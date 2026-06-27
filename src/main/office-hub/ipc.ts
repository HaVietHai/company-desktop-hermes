import { ipcMain, BrowserWindow } from "electron";
import { OfficeHubServer } from "./server";
import { OfficeHubClient } from "./client";
import {
  loadMembership,
  saveMembership,
  clearMembership,
  type Membership,
} from "./client-store";
import type {
  OfficeRole,
  ServerMessage,
  TaskStatus,
  Vec3,
} from "../../shared/office-hub";

const DEFAULT_PORT = 8788;
const JOIN_TIMEOUT_MS = 8000;

const server = new OfficeHubServer();
const client = new OfficeHubClient();

function emit(channel: string, payload: unknown): void {
  for (const w of BrowserWindow.getAllWindows()) {
    w.webContents.send(channel, payload);
  }
}

/** Wire the Meeting Room (Office Hub) IPC. Called once from registerIpcHandlers. */
export function registerOfficeHubIpc(): void {
  // ── Host (boss machine) ──────────────────────────────────────────────
  ipcMain.handle(
    "office-host-start",
    (_e, opts: { port?: number; hostName: string; ceoDisplayName: string }) =>
      server.start({
        port: opts.port ?? DEFAULT_PORT,
        hostName: opts.hostName,
        ceoDisplayName: opts.ceoDisplayName,
        onRoster: (r) => emit("office-roster", r),
        onTasks: (tasks) => emit("office-tasks", tasks),
      }),
  );
  ipcMain.handle("office-host-stop", () => {
    server.stop();
    return true;
  });
  ipcMain.handle("office-host-status", () => ({
    running: server.isRunning(),
    roster: server.snapshot(),
  }));
  ipcMain.handle(
    "office-host-create-invite",
    (_e, role: OfficeRole = "member") => server.createInvite(role),
  );
  ipcMain.handle("office-host-set-role", (_e, id: string, role: OfficeRole) => {
    server.setRole(id, role);
    return true;
  });
  ipcMain.handle("office-host-kick", (_e, id: string) => {
    server.kick(id);
    return true;
  });
  ipcMain.handle("office-host-tasks", () => server.hostTasks());
  ipcMain.handle(
    "office-task-create",
    (_e, title: string, assignees: string[]) =>
      server.createTask(title, assignees),
  );
  ipcMain.handle(
    "office-task-update",
    (_e, id: string, patch: { status?: TaskStatus; progress?: number }) => {
      if (server.isRunning()) server.updateTask(id, patch);
      else client.updateTask(id, patch);
      return true;
    },
  );
  ipcMain.handle("office-task-delete", (_e, id: string) => {
    server.deleteTask(id);
    return true;
  });

  // ── Member (employee machine) ────────────────────────────────────────
  ipcMain.handle(
    "office-join",
    (
      _e,
      opts: {
        address: string;
        code?: string;
        displayName: string;
        machine?: string;
      },
    ) =>
      new Promise<{ ok: boolean; error?: string }>((resolve) => {
        let settled = false;
        const finish = (r: { ok: boolean; error?: string }): void => {
          if (!settled) {
            settled = true;
            resolve(r);
          }
        };
        const saved = loadMembership();
        client.connect(opts.address, {
          onOpen: () => {
            if (opts.code) {
              client.enroll(opts.code, opts.displayName, opts.machine);
            } else if (saved?.token && saved.address === opts.address) {
              client.auth(saved.token);
            } else {
              finish({ ok: false, error: "Cần mã mời để vào lần đầu." });
            }
          },
          onMessage: (m: ServerMessage) => {
            if (m.type === "enrolled") {
              saveMembership({
                address: opts.address,
                token: m.token,
                displayName: opts.displayName,
              });
              emit("office-self", m.self);
              finish({ ok: true });
            } else if (m.type === "authed") {
              emit("office-self", m.self);
              finish({ ok: true });
            } else if (m.type === "roster") {
              emit("office-roster", m.roster);
            } else if (m.type === "tasks") {
              emit("office-tasks", m.tasks);
            } else if (m.type === "error") {
              finish({ ok: false, error: m.message });
            }
          },
          onClose: () => emit("office-disconnected", null),
        });
        setTimeout(
          () => finish({ ok: false, error: "Không kết nối được tới hub." }),
          JOIN_TIMEOUT_MS,
        );
      }),
  );
  ipcMain.handle("office-leave", () => {
    client.leave();
    client.disconnect();
    clearMembership();
    return true;
  });
  ipcMain.handle("office-send-position", (_e, position: Vec3) => {
    // The host moves its own CEO avatar directly; members go through the socket.
    if (server.isRunning()) server.setHostPosition(position);
    else client.sendPosition(position);
    return true;
  });
  ipcMain.handle(
    "office-membership",
    (): Membership | null => loadMembership(),
  );
}

import WebSocket, { WebSocketServer } from "ws";
import { randomUUID } from "crypto";
import { Roster } from "./roster";
import {
  getHubSecret,
  saveMember,
  loadStoredMembers,
  setMemberRole,
  removeStoredMember,
} from "./store";
import {
  generateInviteCode,
  signMemberToken,
  verifyMemberToken,
} from "./tokens";
import { TaskBoard, tasksFor } from "./tasks";
import { GrantBoard, grantsFor } from "./grants";
import type {
  ClientMessage,
  ServerMessage,
  OfficeRole,
  RosterSnapshot,
  Task,
  TaskStatus,
  SkillGrant,
  Vec3,
} from "../../shared/office-hub";

interface Invite {
  role: OfficeRole;
  expiresAt: number;
}

const INVITE_TTL_MS = 10 * 60 * 1000; // single-use code valid 10 min
const HEARTBEAT_TIMEOUT_MS = 30 * 1000;
const CEO_ID = "ceo";

/**
 * The Office Hub host (runs on the boss's machine). Holds the live roster,
 * issues single-use invite codes → signed member tokens, and relays presence.
 * Authority lives here — clients only declare what the hub already authorized.
 */
export class OfficeHubServer {
  private wss: WebSocketServer | null = null;
  private roster: Roster | null = null;
  private secret = "";
  private invites = new Map<string, Invite>();
  private socketMember = new Map<WebSocket, string>();
  private sweep: NodeJS.Timeout | null = null;
  private onRoster: ((r: RosterSnapshot) => void) | null = null;
  private board = new TaskBoard();
  private onTasks: ((tasks: Task[]) => void) | null = null;
  private grantBoard = new GrantBoard();
  private onGrants: ((grants: SkillGrant[]) => void) | null = null;

  isRunning(): boolean {
    return this.wss !== null;
  }

  start(opts: {
    port: number;
    hostName: string;
    ceoDisplayName: string;
    onRoster?: (r: RosterSnapshot) => void;
    onTasks?: (tasks: Task[]) => void;
    onGrants?: (grants: SkillGrant[]) => void;
  }): { ok: boolean; error?: string } {
    if (this.wss) return { ok: true };
    this.secret = getHubSecret();
    this.roster = new Roster(opts.hostName);
    this.onRoster = opts.onRoster ?? null;
    this.onTasks = opts.onTasks ?? null;
    this.onGrants = opts.onGrants ?? null;
    // The host machine is the CEO, present without an invite.
    saveMember({ id: CEO_ID, displayName: opts.ceoDisplayName, role: "ceo" });
    this.roster.upsert({
      id: CEO_ID,
      displayName: opts.ceoDisplayName,
      role: "ceo",
    });
    try {
      this.wss = new WebSocketServer({ port: opts.port });
    } catch (err) {
      return { ok: false, error: (err as Error).message };
    }
    this.wss.on("connection", (socket) => this.handleConnection(socket));
    this.wss.on("error", () => {});
    this.sweep = setInterval(() => {
      this.roster?.expireStale(HEARTBEAT_TIMEOUT_MS);
      this.broadcast();
    }, 10_000);
    return { ok: true };
  }

  createInvite(role: OfficeRole = "member"): string {
    const code = generateInviteCode();
    this.invites.set(code, { role, expiresAt: Date.now() + INVITE_TTL_MS });
    return code;
  }

  setRole(id: string, role: OfficeRole): void {
    setMemberRole(id, role);
    this.roster?.setRole(id, role);
    this.broadcast();
  }

  kick(id: string): void {
    removeStoredMember(id);
    this.roster?.remove(id);
    this.broadcast();
  }

  snapshot(): RosterSnapshot | null {
    return this.roster?.snapshot() ?? null;
  }

  /** The host (CEO) moves its own avatar — no client connection involved. */
  setHostPosition(position: Vec3): void {
    this.roster?.setPosition(CEO_ID, position);
    this.broadcast();
  }

  createTask(title: string, assignees: string[]): Task {
    const t = this.board.create({ title, assignees, createdBy: CEO_ID });
    this.pushTasks();
    return t;
  }

  updateTask(
    id: string,
    patch: { status?: TaskStatus; progress?: number },
  ): void {
    this.board.update(id, patch);
    this.pushTasks();
  }

  deleteTask(id: string): void {
    this.board.remove(id);
    this.pushTasks();
  }

  /** The host (CEO) view: every task. */
  hostTasks(): Task[] {
    return this.board.all();
  }

  // ── Skill grants ─────────────────────────────────────────────────────
  grantSkill(memberId: string, skill: string): SkillGrant {
    const g = this.grantBoard.grant({ memberId, skill, grantedBy: CEO_ID });
    this.pushGrants();
    return g;
  }

  respondGrant(id: string, accept: boolean, reason?: string): void {
    this.grantBoard.respond(id, accept, reason);
    this.pushGrants();
  }

  deleteGrant(id: string): void {
    this.grantBoard.remove(id);
    this.pushGrants();
  }

  /** The host (CEO) view: every grant. */
  hostGrants(): SkillGrant[] {
    return this.grantBoard.all();
  }

  private pushGrants(): void {
    if (!this.roster) return;
    for (const [socket, id] of this.socketMember) {
      const role = this.roster.get(id)?.role ?? "member";
      const msg: ServerMessage = {
        type: "grants",
        grants: grantsFor(this.grantBoard.all(), id, role),
      };
      try {
        socket.send(JSON.stringify(msg));
      } catch {
        /* ignore */
      }
    }
    this.onGrants?.(this.grantBoard.all());
  }

  private pushTasks(): void {
    if (!this.roster) return;
    for (const [socket, id] of this.socketMember) {
      const role = this.roster.get(id)?.role ?? "member";
      const msg: ServerMessage = {
        type: "tasks",
        tasks: tasksFor(this.board.all(), id, role),
      };
      try {
        socket.send(JSON.stringify(msg));
      } catch {
        /* ignore */
      }
    }
    this.onTasks?.(this.board.all());
  }

  stop(): void {
    if (this.sweep) {
      clearInterval(this.sweep);
      this.sweep = null;
    }
    this.wss?.close();
    this.wss = null;
    this.roster = null;
    this.socketMember.clear();
    this.invites.clear();
  }

  private send(socket: WebSocket, msg: ServerMessage): void {
    try {
      socket.send(JSON.stringify(msg));
    } catch {
      /* ignore broken socket */
    }
  }

  private handleConnection(socket: WebSocket): void {
    socket.on("message", (data) => {
      let msg: ClientMessage;
      try {
        msg = JSON.parse(String(data)) as ClientMessage;
      } catch {
        return;
      }
      this.handleMessage(socket, msg);
    });
    socket.on("close", () => {
      const id = this.socketMember.get(socket);
      if (id) {
        this.roster?.setOffline(id);
        this.socketMember.delete(socket);
        this.broadcast();
      }
    });
    socket.on("error", () => {});
  }

  private handleMessage(socket: WebSocket, msg: ClientMessage): void {
    if (!this.roster) return;
    switch (msg.type) {
      case "enroll": {
        const invite = this.invites.get(msg.code);
        if (!invite || invite.expiresAt < Date.now()) {
          this.send(socket, {
            type: "error",
            message: "Mã mời không hợp lệ hoặc đã hết hạn.",
          });
          return;
        }
        this.invites.delete(msg.code); // single-use: consume immediately
        const id = randomUUID();
        saveMember({
          id,
          displayName: msg.displayName,
          role: invite.role,
          machine: msg.machine,
        });
        const member = this.roster.upsert({
          id,
          displayName: msg.displayName,
          role: invite.role,
          machine: msg.machine,
        });
        this.socketMember.set(socket, id);
        const token = signMemberToken(this.secret, {
          memberId: id,
          role: invite.role,
          issuedAt: Date.now(),
        });
        this.send(socket, { type: "enrolled", token, self: member });
        this.broadcast();
        this.pushTasks();
        this.pushGrants();
        break;
      }
      case "auth": {
        const payload = verifyMemberToken(this.secret, msg.token);
        const stored = payload
          ? loadStoredMembers().find((m) => m.id === payload.memberId)
          : undefined;
        if (!payload || !stored) {
          this.send(socket, {
            type: "error",
            message: "Phiên không hợp lệ — cần mã mời mới.",
          });
          return;
        }
        const member = this.roster.upsert({
          id: stored.id,
          displayName: stored.displayName,
          role: stored.role,
          machine: stored.machine,
        });
        this.socketMember.set(socket, stored.id);
        this.send(socket, { type: "authed", self: member });
        this.broadcast();
        this.pushTasks();
        this.pushGrants();
        break;
      }
      case "heartbeat": {
        const id = this.socketMember.get(socket);
        if (id) this.roster.heartbeat(id);
        break;
      }
      case "position": {
        const id = this.socketMember.get(socket);
        if (id) {
          this.roster.setPosition(id, msg.position);
          this.broadcast();
        }
        break;
      }
      case "update-task": {
        const id = this.socketMember.get(socket);
        if (!id) break;
        const role = this.roster.get(id)?.role ?? "member";
        if (this.board.canUpdate(msg.id, id, role)) {
          this.board.update(msg.id, {
            status: msg.status,
            progress: msg.progress,
          });
          this.pushTasks();
        }
        break;
      }
      case "grant-skill": {
        const id = this.socketMember.get(socket);
        if (!id) break;
        const role = this.roster.get(id)?.role ?? "member";
        if (this.grantBoard.canGrant(role)) {
          this.grantBoard.grant({
            memberId: msg.memberId,
            skill: msg.skill,
            grantedBy: id,
          });
          this.pushGrants();
        }
        break;
      }
      case "respond-grant": {
        const id = this.socketMember.get(socket);
        if (!id) break;
        const role = this.roster.get(id)?.role ?? "member";
        if (this.grantBoard.canRespond(msg.id, id, role)) {
          this.grantBoard.respond(msg.id, msg.accept, msg.reason);
          this.pushGrants();
        }
        break;
      }
      case "leave": {
        const id = this.socketMember.get(socket);
        if (id) {
          this.roster.setOffline(id);
          this.broadcast();
        }
        break;
      }
    }
  }

  private broadcast(): void {
    if (!this.roster || !this.wss) return;
    const snap = this.roster.snapshot();
    const payload = JSON.stringify({
      type: "roster",
      roster: snap,
    } satisfies ServerMessage);
    for (const client of this.wss.clients) {
      try {
        client.send(payload);
      } catch {
        /* ignore */
      }
    }
    this.onRoster?.(snap);
  }
}

import WebSocket from "ws";
import type {
  ClientMessage,
  ServerMessage,
  TaskStatus,
  Vec3,
} from "../../shared/office-hub";

const HEARTBEAT_MS = 10_000;

/**
 * Member-side connection to an Office Hub. Connects out to the configured hub
 * address (LAN IP / DDNS / Mesh-VPN virtual IP — all work the same), enrolls
 * with a one-time code or re-auths with a saved token, and streams presence.
 */
export class OfficeHubClient {
  private ws: WebSocket | null = null;
  private hb: NodeJS.Timeout | null = null;

  connect(
    address: string,
    handlers: {
      onMessage: (m: ServerMessage) => void;
      onOpen?: () => void;
      onClose?: () => void;
    },
  ): void {
    this.disconnect();
    const url =
      address.startsWith("ws://") || address.startsWith("wss://")
        ? address
        : `ws://${address}`;
    const ws = new WebSocket(url);
    this.ws = ws;
    ws.on("open", () => {
      handlers.onOpen?.();
      this.hb = setInterval(() => this.send({ type: "heartbeat" }), HEARTBEAT_MS);
    });
    ws.on("message", (data) => {
      try {
        handlers.onMessage(JSON.parse(String(data)) as ServerMessage);
      } catch {
        /* ignore malformed frame */
      }
    });
    ws.on("close", () => {
      this.clearHb();
      handlers.onClose?.();
    });
    ws.on("error", () => {});
  }

  private send(msg: ClientMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify(msg));
      } catch {
        /* ignore */
      }
    }
  }

  enroll(code: string, displayName: string, machine?: string): void {
    this.send({ type: "enroll", code, displayName, machine });
  }

  auth(token: string): void {
    this.send({ type: "auth", token });
  }

  sendPosition(position: Vec3): void {
    this.send({ type: "position", position });
  }

  updateTask(
    id: string,
    patch: { status?: TaskStatus; progress?: number },
  ): void {
    this.send({ type: "update-task", id, ...patch });
  }

  grantSkill(memberId: string, skill: string): void {
    this.send({ type: "grant-skill", memberId, skill });
  }

  respondGrant(id: string, accept: boolean, reason?: string): void {
    this.send({ type: "respond-grant", id, accept, reason });
  }

  leave(): void {
    this.send({ type: "leave" });
  }

  private clearHb(): void {
    if (this.hb) {
      clearInterval(this.hb);
      this.hb = null;
    }
  }

  disconnect(): void {
    this.clearHb();
    try {
      this.ws?.close();
    } catch {
      /* ignore */
    }
    this.ws = null;
  }
}

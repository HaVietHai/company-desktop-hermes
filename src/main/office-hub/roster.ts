import type {
  OfficeMember,
  OfficeRole,
  RosterSnapshot,
  Vec3,
} from "../../shared/office-hub";

/**
 * In-memory roster of who is present in the Meeting Room right now. The hub
 * owns this at runtime; presence (online/lastSeen/position) is volatile, while
 * identity/role come from the persisted store.
 */
export class Roster {
  private members = new Map<string, OfficeMember>();

  constructor(private hostName: string) {}

  /** Add or update a member's identity (called on enroll/auth). */
  upsert(m: {
    id: string;
    displayName: string;
    role: OfficeRole;
    machine?: string;
  }): OfficeMember {
    const existing = this.members.get(m.id);
    const member: OfficeMember = {
      id: m.id,
      displayName: m.displayName,
      role: m.role,
      machine: m.machine ?? existing?.machine,
      online: true,
      lastSeen: Date.now(),
      position: existing?.position,
    };
    this.members.set(m.id, member);
    return member;
  }

  heartbeat(id: string): void {
    const m = this.members.get(id);
    if (m) {
      m.lastSeen = Date.now();
      m.online = true;
    }
  }

  setPosition(id: string, position: Vec3): void {
    const m = this.members.get(id);
    if (m) m.position = position;
  }

  setOffline(id: string): void {
    const m = this.members.get(id);
    if (m) m.online = false;
  }

  setRole(id: string, role: OfficeRole): void {
    const m = this.members.get(id);
    if (m) m.role = role;
  }

  remove(id: string): void {
    this.members.delete(id);
  }

  get(id: string): OfficeMember | undefined {
    return this.members.get(id);
  }

  /** Flag members whose last heartbeat is older than `timeoutMs` as offline. */
  expireStale(timeoutMs: number, now: number = Date.now()): void {
    for (const m of this.members.values()) {
      if (m.online && now - m.lastSeen > timeoutMs) m.online = false;
    }
  }

  snapshot(): RosterSnapshot {
    return {
      hostName: this.hostName,
      members: [...this.members.values()].sort((a, b) =>
        a.displayName.localeCompare(b.displayName),
      ),
    };
  }
}

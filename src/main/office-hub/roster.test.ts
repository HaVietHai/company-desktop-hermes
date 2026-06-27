import { describe, it, expect } from "vitest";
import { Roster } from "./roster";

describe("office-hub Roster", () => {
  it("upserts a member as online and snapshots sorted by name", () => {
    const r = new Roster("Sếp");
    r.upsert({ id: "b", displayName: "Bình", role: "member" });
    r.upsert({ id: "a", displayName: "An", role: "lead" });
    const snap = r.snapshot();
    expect(snap.hostName).toBe("Sếp");
    expect(snap.members.map((m) => m.displayName)).toEqual(["An", "Bình"]);
    expect(snap.members.every((m) => m.online)).toBe(true);
  });

  it("preserves position across an identity update", () => {
    const r = new Roster("h");
    r.upsert({ id: "a", displayName: "An", role: "member" });
    r.setPosition("a", { x: 1, y: 0, z: 2 });
    r.upsert({ id: "a", displayName: "An (renamed)", role: "lead" });
    expect(r.get("a")?.position).toEqual({ x: 1, y: 0, z: 2 });
    expect(r.get("a")?.role).toBe("lead");
  });

  it("expires stale members to offline based on lastSeen", () => {
    const r = new Roster("h");
    const m = r.upsert({ id: "a", displayName: "An", role: "member" });
    const base = m.lastSeen;
    r.expireStale(5000, base + 1000);
    expect(r.get("a")?.online).toBe(true);
    r.expireStale(5000, base + 6000);
    expect(r.get("a")?.online).toBe(false);
  });

  it("setOffline, setRole and remove work", () => {
    const r = new Roster("h");
    r.upsert({ id: "a", displayName: "An", role: "member" });
    r.setRole("a", "lead");
    expect(r.get("a")?.role).toBe("lead");
    r.setOffline("a");
    expect(r.get("a")?.online).toBe(false);
    r.remove("a");
    expect(r.get("a")).toBeUndefined();
  });
});

import { describe, it, expect } from "vitest";
import { TaskBoard, tasksFor } from "./tasks";
import type { Task } from "../../shared/office-hub";

function mk(id: string, assignees: string[]): Task {
  return {
    id,
    title: id,
    assignees,
    status: "todo",
    progress: 0,
    createdBy: "ceo",
    createdAt: 0,
  };
}

describe("office-hub task ACL (tasksFor)", () => {
  const tasks = [mk("t1", ["a"]), mk("t2", ["b"]), mk("t3", ["a", "b"])];

  it("a CEO sees every task", () => {
    expect(tasksFor(tasks, "a", "ceo").map((t) => t.id)).toEqual([
      "t1",
      "t2",
      "t3",
    ]);
  });

  it("a member sees only their own + shared tasks, never others'", () => {
    expect(tasksFor(tasks, "a", "member").map((t) => t.id)).toEqual([
      "t1",
      "t3",
    ]);
    expect(tasksFor(tasks, "b", "member").map((t) => t.id)).toEqual([
      "t2",
      "t3",
    ]);
    expect(tasksFor(tasks, "c", "member")).toEqual([]);
  });
});

describe("office-hub TaskBoard", () => {
  it("creates a task as todo at 0%", () => {
    const b = new TaskBoard();
    const t = b.create({ title: "Viết bài", assignees: ["a"], createdBy: "ceo" });
    expect(t.status).toBe("todo");
    expect(t.progress).toBe(0);
    expect(b.all()).toHaveLength(1);
  });

  it("clamps progress and syncs status", () => {
    const b = new TaskBoard();
    const t = b.create({ title: "x", assignees: ["a"], createdBy: "ceo" });
    b.update(t.id, { progress: 40 });
    expect(b.all()[0].status).toBe("doing");
    b.update(t.id, { progress: 250 });
    expect(b.all()[0].progress).toBe(100);
    expect(b.all()[0].status).toBe("done");
  });

  it("enforces who can update (assignee or CEO only)", () => {
    const b = new TaskBoard();
    const t = b.create({ title: "x", assignees: ["a"], createdBy: "ceo" });
    expect(b.canUpdate(t.id, "a", "member")).toBe(true);
    expect(b.canUpdate(t.id, "b", "member")).toBe(false);
    expect(b.canUpdate(t.id, "b", "ceo")).toBe(true);
  });

  it("removes a task", () => {
    const b = new TaskBoard();
    const t = b.create({ title: "x", assignees: ["a"], createdBy: "ceo" });
    b.remove(t.id);
    expect(b.all()).toHaveLength(0);
  });
});

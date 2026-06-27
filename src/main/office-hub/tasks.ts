import { randomUUID } from "crypto";
import type { Task, TaskStatus, OfficeRole } from "../../shared/office-hub";

/**
 * ACL: a regular member only sees tasks they're an assignee of (shared tasks
 * with several assignees are visible to all of them). A CEO sees everything.
 * Enforced server-side — the board UI never filters on the client.
 */
export function tasksFor(
  tasks: Task[],
  memberId: string,
  role: OfficeRole,
): Task[] {
  if (role === "ceo") return tasks;
  return tasks.filter((t) => t.assignees.includes(memberId));
}

export class TaskBoard {
  private tasks: Task[] = [];

  all(): Task[] {
    return this.tasks;
  }

  create(input: {
    title: string;
    assignees: string[];
    createdBy: string;
  }): Task {
    const task: Task = {
      id: randomUUID(),
      title: input.title.trim(),
      assignees: input.assignees,
      status: "todo",
      progress: 0,
      createdBy: input.createdBy,
      createdAt: Date.now(),
    };
    this.tasks.push(task);
    return task;
  }

  update(
    id: string,
    patch: { status?: TaskStatus; progress?: number },
  ): Task | null {
    const t = this.tasks.find((x) => x.id === id);
    if (!t) return null;
    if (patch.status) t.status = patch.status;
    if (typeof patch.progress === "number") {
      t.progress = Math.max(0, Math.min(100, Math.round(patch.progress)));
    }
    // Keep status and progress loosely consistent.
    if (t.status === "done") t.progress = 100;
    else if (t.progress >= 100) t.status = "done";
    else if (t.status === "todo" && t.progress > 0) t.status = "doing";
    return t;
  }

  remove(id: string): void {
    this.tasks = this.tasks.filter((t) => t.id !== id);
  }

  /** Whether `memberId` may update task `id` (an assignee, or the CEO). */
  canUpdate(id: string, memberId: string, role: OfficeRole): boolean {
    if (role === "ceo") return true;
    const t = this.tasks.find((x) => x.id === id);
    return !!t && t.assignees.includes(memberId);
  }
}

import { useState } from "react";
import { AppModal, AppModalTitle } from "../../components/modal/AppModal";
import { useI18n } from "../../components/useI18n";
import type {
  Task,
  TaskStatus,
  OfficeMember,
} from "../../../../shared/office-hub";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  /** ACL-filtered task list as delivered by the hub for this machine. */
  tasks: Task[];
  members: OfficeMember[];
  isCeo: boolean;
  selfId: string;
}

/**
 * The "whiteboard" — opened from the 3D board. The hub already filters tasks
 * per viewer (a member only receives their own + shared tasks), so this just
 * renders what it's given. The CEO additionally gets an assign form.
 */
export default function TaskBoardModal({
  open,
  onOpenChange,
  tasks,
  members,
  isCeo,
  selfId,
}: Props): React.JSX.Element {
  const { t } = useI18n();
  const [title, setTitle] = useState("");
  const [assignees, setAssignees] = useState<string[]>([]);

  const nameOf = (id: string): string =>
    members.find((m) => m.id === id)?.displayName ?? id;

  async function create(): Promise<void> {
    if (!title.trim() || assignees.length === 0) return;
    await window.hermesAPI.officeTaskCreate(title.trim(), assignees);
    setTitle("");
    setAssignees([]);
  }

  function toggleAssignee(id: string): void {
    setAssignees((a) =>
      a.includes(id) ? a.filter((x) => x !== id) : [...a, id],
    );
  }

  return (
    <AppModal
      open={open}
      onOpenChange={onOpenChange}
      contentClassName="board-modal"
    >
      <div className="board-head">
        <AppModalTitle className="board-title">
          {t("office.meeting.boardTitle")}
        </AppModalTitle>
        <button className="btn-ghost" onClick={() => onOpenChange(false)}>
          ✕
        </button>
      </div>
      <div className="board-body">
        {isCeo && (
          <div className="board-assign">
            <input
              className="input"
              placeholder={t("office.meeting.taskTitlePlaceholder")}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="board-assignees">
              {members.map((m) => (
                <label key={m.id} className="board-assignee">
                  <input
                    type="checkbox"
                    checked={assignees.includes(m.id)}
                    onChange={() => toggleAssignee(m.id)}
                  />
                  {m.displayName}
                </label>
              ))}
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={create}
              disabled={!title.trim() || assignees.length === 0}
            >
              {t("office.meeting.assign")}
            </button>
          </div>
        )}

        <div className="board-notes">
          {tasks.length === 0 ? (
            <div className="meeting-empty">{t("office.meeting.noTasks")}</div>
          ) : (
            tasks.map((task) => {
              const canEdit = isCeo || task.assignees.includes(selfId);
              return (
                <div key={task.id} className="board-note">
                  <div className="board-note-title">{task.title}</div>
                  <div className="board-note-meta">
                    {task.assignees.map(nameOf).join(", ")}
                  </div>
                  <div className="board-progress">
                    <div
                      className="board-progress-bar"
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                  {canEdit ? (
                    <div className="board-note-actions">
                      <select
                        className="input board-status"
                        value={task.status}
                        onChange={(e) =>
                          void window.hermesAPI.officeTaskUpdate(task.id, {
                            status: e.target.value as TaskStatus,
                          })
                        }
                      >
                        <option value="todo">
                          {t("office.meeting.statusTodo")}
                        </option>
                        <option value="doing">
                          {t("office.meeting.statusDoing")}
                        </option>
                        <option value="done">
                          {t("office.meeting.statusDone")}
                        </option>
                      </select>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={task.progress}
                        onChange={(e) =>
                          void window.hermesAPI.officeTaskUpdate(task.id, {
                            progress: Number(e.target.value),
                          })
                        }
                      />
                      <span className="board-pct">{task.progress}%</span>
                      {isCeo && (
                        <button
                          className="btn-ghost board-del"
                          onClick={() =>
                            void window.hermesAPI.officeTaskDelete(task.id)
                          }
                          title={t("common.delete")}
                        >
                          🗑
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="board-note-status">
                      {t(`office.meeting.status${cap(task.status)}`)} ·{" "}
                      {task.progress}%
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </AppModal>
  );
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

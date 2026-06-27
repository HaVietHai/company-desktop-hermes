import { useState } from "react";
import { AppModal, AppModalTitle } from "../../components/modal/AppModal";
import { useI18n } from "../../components/useI18n";
import type {
  SkillGrant,
  OfficeMember,
} from "../../../../shared/office-hub";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  /** ACL-filtered grants as delivered by the hub for this machine. */
  grants: SkillGrant[];
  members: OfficeMember[];
  isCeo: boolean;
  selfId: string;
}

/**
 * Skill/permission grants (Pha 3). The CEO grants a skill to a member; that
 * member's agent autonomously vets it (accept/reject) — the member can also
 * override manually here. The hub already filters grants per viewer.
 */
export default function GrantsModal({
  open,
  onOpenChange,
  grants,
  members,
  isCeo,
  selfId,
}: Props): React.JSX.Element {
  const { t } = useI18n();
  const [member, setMember] = useState("");
  const [skill, setSkill] = useState("");

  const nameOf = (id: string): string =>
    members.find((m) => m.id === id)?.displayName ?? id;

  const grantable = members.filter((m) => m.role !== "ceo");

  async function grant(): Promise<void> {
    if (!member || !skill.trim()) return;
    await window.hermesAPI.officeGrantSkill(member, skill.trim());
    setSkill("");
  }

  const reasonText = (g: SkillGrant): string =>
    g.reason ? t(`office.meeting.grantReason.${g.reason}`) : "";

  return (
    <AppModal
      open={open}
      onOpenChange={onOpenChange}
      contentClassName="board-modal"
    >
      <div className="board-head">
        <AppModalTitle className="board-title">
          {t("office.meeting.grantsTitle")}
        </AppModalTitle>
        <button className="btn-ghost" onClick={() => onOpenChange(false)}>
          ✕
        </button>
      </div>
      <div className="board-body">
        {isCeo && (
          <div className="board-assign">
            <select
              className="input"
              value={member}
              onChange={(e) => setMember(e.target.value)}
            >
              <option value="">{t("office.meeting.selectMember")}</option>
              {grantable.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.displayName}
                </option>
              ))}
            </select>
            <input
              className="input"
              placeholder={t("office.meeting.skillPlaceholder")}
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
            />
            <button
              className="btn btn-primary btn-sm"
              onClick={grant}
              disabled={!member || !skill.trim()}
            >
              {t("office.meeting.grantBtn")}
            </button>
          </div>
        )}

        <div className="board-notes">
          {grants.length === 0 ? (
            <div className="meeting-empty">{t("office.meeting.noGrants")}</div>
          ) : (
            grants.map((g) => {
              const mine = g.memberId === selfId;
              return (
                <div key={g.id} className="board-note">
                  <div className="board-note-title">{g.skill}</div>
                  <div className="board-note-meta">
                    {nameOf(g.memberId)} ·{" "}
                    <span className={`grant-badge ${g.status}`}>
                      {t(`office.meeting.grant${cap(g.status)}`)}
                    </span>
                  </div>
                  {reasonText(g) && (
                    <div className="board-note-status">{reasonText(g)}</div>
                  )}
                  <div className="board-note-actions">
                    {mine && g.status === "pending" && (
                      <>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            void window.hermesAPI.officeRespondGrant(
                              g.id,
                              true,
                              "manualAccept",
                            )
                          }
                        >
                          {t("office.meeting.accept")}
                        </button>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            void window.hermesAPI.officeRespondGrant(
                              g.id,
                              false,
                              "manualReject",
                            )
                          }
                        >
                          {t("office.meeting.reject")}
                        </button>
                      </>
                    )}
                    {isCeo && (
                      <button
                        className="btn-ghost board-del"
                        onClick={() =>
                          void window.hermesAPI.officeGrantDelete(g.id)
                        }
                        title={t("office.meeting.revoke")}
                      >
                        🗑
                      </button>
                    )}
                  </div>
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

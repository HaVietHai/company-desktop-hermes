import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import Office3D from "../Office/office3d/Office3D";
import { profilesToOfficeAgents } from "../Office/office3d/agents";
import type { OfficeAgent } from "../Office/office3d/core/types";
import { useI18n } from "../../components/useI18n";
import type {
  OfficeMember,
  OfficeRole,
  RosterSnapshot,
} from "../../../../shared/office-hub";

interface MeetingRoomProps {
  profile?: string;
  visible?: boolean;
}

/**
 * Phòng Họp — the networked Meeting Room (Pha 1b). Host (boss) runs the hub on
 * this machine; members join with a one-time code. Everyone present is rendered
 * as a 3D avatar (reusing the Office 3D renderer) plus a roster ("Nhân sự").
 */
function MeetingRoom({ profile }: MeetingRoomProps): React.JSX.Element {
  const { t } = useI18n();
  const [hosting, setHosting] = useState(false);
  const [self, setSelf] = useState<OfficeMember | null>(null);
  const [roster, setRoster] = useState<RosterSnapshot | null>(null);
  const [inviteCode, setInviteCode] = useState<string | null>(null);
  const [address, setAddress] = useState("localhost:8788");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const offRoster = window.hermesAPI.onOfficeRoster((r) => setRoster(r));
    const offSelf = window.hermesAPI.onOfficeSelf((s) => setSelf(s));
    const offDisc = window.hermesAPI.onOfficeDisconnected(() => setSelf(null));
    window.hermesAPI.officeHostStatus().then((st) => {
      setHosting(st.running);
      if (st.roster) setRoster(st.roster);
    });
    window.hermesAPI.officeMembership().then((m) => {
      if (m?.displayName) setName(m.displayName);
    });
    return () => {
      offRoster();
      offSelf();
      offDisc();
    };
  }, []);

  const inRoom = hosting || self !== null;
  const isCeo = hosting || self?.role === "ceo";

  const roleLabel = useCallback(
    (role: OfficeRole): string => t(`office.meeting.role${cap(role)}`),
    [t],
  );

  async function handleHost(): Promise<void> {
    const who = name.trim() || profile || "CEO";
    setBusy(true);
    const res = await window.hermesAPI.officeHostStart({
      hostName: who,
      ceoDisplayName: who,
    });
    setBusy(false);
    if (res.ok) {
      setHosting(true);
      const st = await window.hermesAPI.officeHostStatus();
      if (st.roster) setRoster(st.roster);
    } else {
      toast.error(res.error || t("office.meeting.errorGeneric"));
    }
  }

  async function handleStopHost(): Promise<void> {
    await window.hermesAPI.officeHostStop();
    setHosting(false);
    setRoster(null);
    setInviteCode(null);
  }

  async function handleInvite(): Promise<void> {
    const c = await window.hermesAPI.officeHostCreateInvite("member");
    setInviteCode(c);
  }

  async function handleJoin(): Promise<void> {
    if (!name.trim()) {
      toast.error(t("office.meeting.nameRequired"));
      return;
    }
    setBusy(true);
    const res = await window.hermesAPI.officeJoin({
      address: address.trim(),
      code: code.trim() || undefined,
      displayName: name.trim(),
    });
    setBusy(false);
    if (res.ok) setCode("");
    else toast.error(res.error || t("office.meeting.errorGeneric"));
  }

  async function handleLeave(): Promise<void> {
    await window.hermesAPI.officeLeave();
    setSelf(null);
    setRoster(null);
  }

  async function changeRole(id: string, role: OfficeRole): Promise<void> {
    await window.hermesAPI.officeHostSetRole(id, role);
  }

  async function kick(id: string): Promise<void> {
    if (!window.confirm(t("office.meeting.kickConfirm"))) return;
    await window.hermesAPI.officeHostKick(id);
  }

  const members = roster?.members ?? [];
  const agents: OfficeAgent[] = profilesToOfficeAgents(
    members
      .filter((m) => m.online)
      .map((m) => ({
        name: m.id,
        displayName: m.displayName,
        model: roleLabel(m.role),
        gatewayRunning: m.online,
      })),
  );
  const selfId = self?.id ?? "ceo";

  // ── Lobby (not in a room) ──────────────────────────────────────────────
  if (!inRoom) {
    return (
      <div className="meeting-container">
        <div className="meeting-header">
          <h2 className="meeting-title">{t("office.meeting.title")}</h2>
          <p className="meeting-subtitle">{t("office.meeting.subtitle")}</p>
        </div>
        <div className="meeting-lobby">
          <input
            className="input"
            placeholder={t("office.meeting.yourNamePlaceholder")}
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
          />
          <div className="meeting-lobby-cards">
            <section className="meeting-card">
              <div className="meeting-card-title">
                {t("office.meeting.hostTitle")}
              </div>
              <p className="meeting-card-hint">{t("office.meeting.hostHint")}</p>
              <button
                className="btn btn-primary"
                onClick={handleHost}
                disabled={busy}
              >
                {t("office.meeting.startHost")}
              </button>
            </section>
            <section className="meeting-card">
              <div className="meeting-card-title">
                {t("office.meeting.joinTitle")}
              </div>
              <p className="meeting-card-hint">{t("office.meeting.joinHint")}</p>
              <label className="meeting-field-label">
                {t("office.meeting.address")}
              </label>
              <input
                className="input"
                placeholder={t("office.meeting.addressPlaceholder")}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <label className="meeting-field-label">
                {t("office.meeting.code")}
              </label>
              <input
                className="input"
                placeholder={t("office.meeting.codePlaceholder")}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
              />
              <button
                className="btn btn-primary"
                onClick={handleJoin}
                disabled={busy}
              >
                {busy ? t("office.meeting.joining") : t("office.meeting.join")}
              </button>
            </section>
          </div>
        </div>
      </div>
    );
  }

  // ── In a room ──────────────────────────────────────────────────────────
  return (
    <div className="meeting-room">
      <div className="meeting-stage">
        <Office3D
          agents={agents}
          selectedId={selectedId}
          onSelectAgent={setSelectedId}
        />
      </div>
      <aside className="meeting-panel">
        <div className="meeting-panel-head">
          <span className="meeting-panel-title">
            {t("office.meeting.rosterTitle")}
          </span>
          <button
            className="btn btn-secondary btn-sm"
            onClick={hosting ? handleStopHost : handleLeave}
          >
            {hosting
              ? t("office.meeting.stopHost")
              : t("office.meeting.leave")}
          </button>
        </div>

        {isCeo && (
          <div className="meeting-invite">
            <button
              className="btn btn-primary btn-sm"
              onClick={handleInvite}
            >
              {t("office.meeting.createInvite")}
            </button>
            <p className="meeting-card-hint">{t("office.meeting.inviteHint")}</p>
            {inviteCode && (
              <div className="meeting-invite-code">
                <code>{inviteCode}</code>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    navigator.clipboard?.writeText(inviteCode);
                    toast.success(t("office.meeting.copied"));
                  }}
                >
                  {t("office.meeting.copy")}
                </button>
              </div>
            )}
          </div>
        )}

        <div className="meeting-roster">
          {members.length === 0 ? (
            <div className="meeting-empty">{t("office.meeting.noMembers")}</div>
          ) : (
            members.map((m) => (
              <div key={m.id} className="meeting-member">
                <span
                  className={`meeting-dot ${m.online ? "on" : "off"}`}
                  title={
                    m.online
                      ? t("office.meeting.online")
                      : t("office.meeting.offline")
                  }
                />
                <div className="meeting-member-info">
                  <span className="meeting-member-name">
                    {m.displayName}
                    {m.id === selfId && ` (${t("office.meeting.you")})`}
                  </span>
                  <span className="meeting-member-role">
                    {roleLabel(m.role)}
                  </span>
                </div>
                {isCeo && m.role !== "ceo" && (
                  <div className="meeting-member-actions">
                    <select
                      className="input meeting-role-select"
                      value={m.role}
                      onChange={(e) =>
                        changeRole(m.id, e.target.value as OfficeRole)
                      }
                    >
                      <option value="member">
                        {t("office.meeting.roleMember")}
                      </option>
                      <option value="lead">
                        {t("office.meeting.roleLead")}
                      </option>
                    </select>
                    <button
                      className="btn-ghost meeting-kick"
                      onClick={() => kick(m.id)}
                      title={t("office.meeting.kick")}
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default MeetingRoom;

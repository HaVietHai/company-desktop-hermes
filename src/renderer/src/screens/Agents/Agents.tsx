import { useState, useEffect, useCallback } from "react";
import { Plus, ChatBubble, Pencil, Puzzle, Trash } from "../../assets/icons";
import ClassesModal from "../../components/classes/ClassesModal";
import ProfileAvatar from "../../components/common/ProfileAvatar";
import { useI18n } from "../../components/useI18n";
import { useProfileModal } from "../../components/profile/ProfileModalContext";
import { slugifyProfileName } from "../../../../shared/profileSlug";

interface ProfileInfo {
  name: string;
  displayName?: string;
  path: string;
  isDefault: boolean;
  isActive: boolean;
  model: string;
  provider: string;
  hasEnv: boolean;
  hasSoul: boolean;
  skillCount: number;
  gatewayRunning: boolean;
  color?: string;
  avatar?: string | null;
}

interface AgentsProps {
  activeProfile: string;
  onSelectProfile: (name: string) => void;
  onChatWith: (name: string) => void;
}

function Agents({
  activeProfile,
  onSelectProfile,
  onChatWith,
}: AgentsProps): React.JSX.Element {
  const { t } = useI18n();
  const { openProfile } = useProfileModal();
  const [profiles, setProfiles] = useState<ProfileInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [cloneConfig, setCloneConfig] = useState(true);
  const [showClasses, setShowClasses] = useState(false);
  const [ceo, setCeo] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  const loadProfiles = useCallback(async (): Promise<void> => {
    const [list, ceoName] = await Promise.all([
      window.hermesAPI.listProfiles(),
      window.hermesAPI.getCeo(),
    ]);
    setProfiles(list);
    setCeo(ceoName);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  async function handleCreate(): Promise<void> {
    const displayName = newName.trim();
    const slug = slugifyProfileName(displayName);
    if (!slug) {
      setError(t("agents.nameInvalid"));
      return;
    }
    setCreating(true);
    setError("");
    const result = await window.hermesAPI.createProfile(slug, cloneConfig);
    // Keep the accented label; the slug stays the on-disk id.
    if (result.success && displayName !== slug) {
      await window.hermesAPI.setProfileDisplayName(slug, displayName);
    }
    setCreating(false);
    if (result.success) {
      setShowCreate(false);
      setNewName("");
    } else {
      setError(result.error || t("agents.createFailed"));
    }
    loadProfiles();
  }

  async function handleSelect(name: string): Promise<void> {
    await window.hermesAPI.setActiveProfile(name);
    onSelectProfile(name);
    loadProfiles();
  }

  // "Chat" button — make the agent active (starts its gateway) then open a
  // conversation with it. The only path here that starts a chat.
  async function handleChatWith(name: string): Promise<void> {
    await window.hermesAPI.setActiveProfile(name);
    onChatWith(name);
    loadProfiles();
  }

  async function handleDelete(name: string): Promise<void> {
    if (!window.confirm(t("agents.deleteProfileConfirm"))) return;
    const result = await window.hermesAPI.deleteProfile(name);
    if (result.success) {
      if (activeProfile === name) onSelectProfile("default");
      loadProfiles();
    } else {
      setError(result.error || t("agents.deleteFailed"));
    }
  }

  function providerLabel(provider: string): string {
    if (!provider || provider === "auto") return t("agents.auto");
    if (provider === "custom") return t("agents.local");
    return provider.charAt(0).toUpperCase() + provider.slice(1);
  }

  if (loading) {
    return (
      <div className="agents-container">
        <div className="agents-loading">
          <div className="loading-spinner" />
        </div>
      </div>
    );
  }

  return (
    <div className="agents-container">
      <div className="agents-header">
        <div>
          <h2 className="agents-title">{t("agents.title")}</h2>
          <p className="agents-subtitle">{t("agents.subtitle")}</p>
        </div>
        <div className="agents-header-actions">
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setShowClasses(true)}
          >
            <Puzzle size={14} />
            {t("agents.classes.button")}
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowCreate(true)}
          >
            <Plus size={14} />
            {t("agents.newAgent")}
          </button>
        </div>
      </div>

      <ClassesModal
        open={showClasses}
        onOpenChange={setShowClasses}
        profiles={profiles}
      />

      {showCreate && (
        <div className="agents-create">
          <input
            className="input"
            placeholder={t("agents.namePlaceholder")}
            value={newName}
            maxLength={80}
            onChange={(e) => {
              setNewName(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
            autoFocus
          />
          {newName.trim() && (
            <div className="agents-create-id-hint">
              {t("agents.idHint", { id: slugifyProfileName(newName.trim()) })}
            </div>
          )}
          <label className="agents-create-clone">
            <input
              type="checkbox"
              checked={cloneConfig}
              onChange={(e) => setCloneConfig(e.target.checked)}
            />
            <span>{t("agents.cloneConfig")}</span>
          </label>
          {error && <div className="agents-create-error">{error}</div>}
          <div className="agents-create-actions">
            <button
              className="btn btn-primary btn-sm"
              onClick={handleCreate}
              disabled={creating || !newName.trim()}
            >
              {creating ? t("agents.creating") : t("agents.create")}
            </button>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setShowCreate(false);
                setError("");
              }}
            >
              {t("common.cancel")}
            </button>
          </div>
        </div>
      )}

      {!showCreate && error && (
        <div className="agents-create-error">{error}</div>
      )}

      <div className="agents-grid">
        {profiles.map((p) => (
          <div
            key={p.name}
            className={`agents-card ${activeProfile === p.name ? "active" : ""}`}
            onClick={() => handleSelect(p.name)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSelect(p.name);
            }}
          >
            <div className="agents-card-actions">
              <button
                type="button"
                className="agents-card-edit"
                title={t("agents.editAppearance")}
                aria-label={t("agents.editAppearance")}
                onClick={(e) => {
                  e.stopPropagation();
                  setError("");
                  openProfile(p.name, {
                    onChanged: loadProfiles,
                    onDeleted: (n) => {
                      if (activeProfile === n) onSelectProfile("default");
                    },
                  });
                }}
              >
                <Pencil size={14} />
              </button>
              {/* Delete — hidden for the default profile and when this is the
                  last remaining agent (must always keep at least one). */}
              {profiles.length > 1 && !p.isDefault && (
                <button
                  type="button"
                  className="agents-card-delete"
                  title={t("agents.deleteTitle")}
                  aria-label={t("agents.deleteTitle")}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(p.name);
                  }}
                >
                  <Trash size={14} />
                </button>
              )}
            </div>
            <div className="agents-card-header">
              <ProfileAvatar
                name={p.name}
                color={p.color}
                avatar={p.avatar}
                size={36}
              />
              <div className="agents-card-info">
                <div className="agents-card-name">
                  {p.displayName ?? p.name}
                  {p.name === ceo && (
                    <span className="agents-card-ceo">
                      {t("agents.ceoBadge")}
                    </span>
                  )}
                </div>
                <div className="agents-card-provider">
                  {providerLabel(p.provider)}
                </div>
              </div>
            </div>
            <div className="agents-card-model">
              {p.model ? p.model.split("/").pop() : t("agents.noModel")}
            </div>
            <div className="agents-card-stats">
              <span>{t("agents.skillsCount", { count: p.skillCount })}</span>
              <span className="agents-card-dot" />
              {p.gatewayRunning ? (
                <span className="agents-card-gateway-on">
                  {t("agents.gatewayRunning")}
                </span>
              ) : (
                <span>{t("agents.gatewayOff")}</span>
              )}
            </div>
            <div className="agents-card-footer">
              <button
                className="btn btn-primary btn-sm"
                onClick={(e) => {
                  e.stopPropagation();
                  handleChatWith(p.name);
                }}
              >
                <ChatBubble size={13} />
                {t("agents.chat")}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Agents;

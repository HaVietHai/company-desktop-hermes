import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import { AppModal, AppModalTitle } from "../modal/AppModal";
import { useI18n } from "../useI18n";
import { Plus, Trash, X, Download } from "../../assets/icons";
import type { AgentClass } from "../../../../shared/agentClass";

interface BundledSkill {
  name: string;
  description: string;
  category: string;
}

interface ModelEntry {
  id: string;
  name: string;
  provider: string;
  model: string;
  baseUrl: string;
}

interface ProfileLite {
  name: string;
  displayName?: string;
}

interface ClassesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profiles: ProfileLite[];
}

type Draft = {
  id: string;
  displayName: string;
  skills: string[];
  model?: string;
  provider?: string;
  baseUrl?: string;
  personaSeed?: string;
};

const emptyDraft = (): Draft => ({ id: "", displayName: "", skills: [] });

function ClassesModal({
  open,
  onOpenChange,
  profiles,
}: ClassesModalProps): React.JSX.Element {
  const { t } = useI18n();
  const [classes, setClasses] = useState<AgentClass[]>([]);
  const [catalog, setCatalog] = useState<BundledSkill[]>([]);
  const [models, setModels] = useState<ModelEntry[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [skillFilter, setSkillFilter] = useState("");
  const [applyClassId, setApplyClassId] = useState("");
  const [applyTarget, setApplyTarget] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (): Promise<void> => {
    const [cls, skills, mdls] = await Promise.all([
      window.hermesAPI.listClasses(),
      window.hermesAPI.listBundledSkills(),
      window.hermesAPI.listModels(),
    ]);
    setClasses(cls);
    setCatalog(skills);
    setModels(mdls);
  }, []);

  useEffect(() => {
    if (open) load();
  }, [open, load]);

  function startNew(): void {
    setDraft(emptyDraft());
    setSkillFilter("");
  }

  function editClass(c: AgentClass): void {
    setDraft({ ...c, skills: [...c.skills] });
    setSkillFilter("");
  }

  function toggleSkill(name: string): void {
    setDraft((d) =>
      d
        ? {
            ...d,
            skills: d.skills.includes(name)
              ? d.skills.filter((s) => s !== name)
              : [...d.skills, name],
          }
        : d,
    );
  }

  function pickModel(value: string): void {
    setDraft((d) => {
      if (!d) return d;
      if (!value) return { ...d, model: undefined, provider: undefined, baseUrl: undefined };
      const m = models.find((x) => x.id === value);
      return m
        ? { ...d, model: m.model, provider: m.provider, baseUrl: m.baseUrl }
        : d;
    });
  }

  async function handleSave(): Promise<void> {
    if (!draft) return;
    if (!draft.displayName.trim()) {
      toast.error(t("agents.classes.nameRequired"));
      return;
    }
    setBusy(true);
    const res = await window.hermesAPI.saveClass(draft);
    setBusy(false);
    if (res.success) {
      toast.success(t("agents.classes.saved"));
      setDraft(null);
      load();
    } else {
      toast.error(res.error || t("agents.classes.saveFailed"));
    }
  }

  async function handleDelete(id: string): Promise<void> {
    if (!window.confirm(t("agents.classes.deleteConfirm"))) return;
    await window.hermesAPI.deleteClass(id);
    if (draft?.id === id) setDraft(null);
    load();
  }

  async function handleApply(): Promise<void> {
    if (!applyClassId || !applyTarget) return;
    setBusy(true);
    const res = await window.hermesAPI.applyClassToProfile(
      applyClassId,
      applyTarget,
    );
    setBusy(false);
    if (res.success) {
      const failed = res.failedSkills?.length
        ? ` (${t("agents.classes.someSkillsFailed", {
            list: res.failedSkills.join(", "),
          })})`
        : "";
      toast.success(t("agents.classes.applied") + failed);
    } else {
      toast.error(res.error || t("agents.classes.applyFailed"));
    }
  }

  const selectedModelId =
    draft && draft.model
      ? (models.find(
          (m) => m.model === draft.model && m.provider === draft.provider,
        )?.id ?? "")
      : "";

  const filteredCatalog = skillFilter
    ? catalog.filter((s) =>
        `${s.name} ${s.category}`
          .toLowerCase()
          .includes(skillFilter.toLowerCase()),
      )
    : catalog;

  return (
    <AppModal
      open={open}
      onOpenChange={onOpenChange}
      contentClassName="classes-modal"
    >
      <div className="classes-modal-header">
        <AppModalTitle className="classes-modal-title">
          {t("agents.classes.title")}
        </AppModalTitle>
        <button className="btn-ghost" onClick={() => onOpenChange(false)}>
          <X size={18} />
        </button>
      </div>

      <div className="classes-modal-body">
        {/* Existing classes */}
        <div className="classes-list">
          <div className="classes-list-head">
            <span>{t("agents.classes.yours")}</span>
            <button className="btn btn-primary btn-sm" onClick={startNew}>
              <Plus size={13} />
              {t("agents.classes.new")}
            </button>
          </div>
          {classes.length === 0 ? (
            <div className="classes-empty">{t("agents.classes.none")}</div>
          ) : (
            classes.map((c) => (
              <div key={c.id} className="classes-row">
                <button
                  className="classes-row-name"
                  onClick={() => editClass(c)}
                >
                  <span className="classes-row-title">{c.displayName}</span>
                  <span className="classes-row-meta">
                    {t("agents.classes.skillCount", { count: c.skills.length })}
                    {c.model ? ` · ${c.model}` : ""}
                  </span>
                </button>
                <button
                  className="btn-ghost"
                  onClick={() => handleDelete(c.id)}
                  title={t("common.delete")}
                >
                  <Trash size={14} />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Editor */}
        {draft && (
          <div className="classes-editor">
            <label className="classes-field-label">
              {t("agents.classes.nameLabel")}
            </label>
            <input
              className="input"
              placeholder={t("agents.classes.namePlaceholder")}
              value={draft.displayName}
              maxLength={80}
              onChange={(e) =>
                setDraft({ ...draft, displayName: e.target.value })
              }
              autoFocus
            />

            <label className="classes-field-label">
              {t("agents.classes.model")}
            </label>
            <select
              className="input"
              value={selectedModelId}
              onChange={(e) => pickModel(e.target.value)}
            >
              <option value="">{t("agents.classes.modelNone")}</option>
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.provider})
                </option>
              ))}
            </select>

            <label className="classes-field-label">
              {t("agents.classes.persona")}
            </label>
            <textarea
              className="input classes-persona"
              placeholder={t("agents.classes.personaPlaceholder")}
              value={draft.personaSeed ?? ""}
              onChange={(e) =>
                setDraft({ ...draft, personaSeed: e.target.value })
              }
              rows={3}
            />

            <label className="classes-field-label">
              {t("agents.classes.skills")} ({draft.skills.length})
            </label>
            <input
              className="input"
              placeholder={t("common.searchPlaceholder")}
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
            />
            <div className="classes-skill-list">
              {filteredCatalog.map((s) => (
                <label key={s.name} className="classes-skill-row">
                  <input
                    type="checkbox"
                    checked={draft.skills.includes(s.name)}
                    onChange={() => toggleSkill(s.name)}
                  />
                  <span className="classes-skill-name">{s.name}</span>
                  <span className="classes-skill-cat">{s.category}</span>
                </label>
              ))}
            </div>

            <div className="classes-editor-actions">
              <button
                className="btn btn-primary btn-sm"
                onClick={handleSave}
                disabled={busy}
              >
                {t("common.save")}
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setDraft(null)}
              >
                {t("common.cancel")}
              </button>
            </div>
          </div>
        )}

        {/* Apply to an agent */}
        <div className="classes-apply">
          <span className="classes-field-label">
            {t("agents.classes.applyTitle")}
          </span>
          <div className="classes-apply-row">
            <select
              className="input"
              value={applyClassId}
              onChange={(e) => setApplyClassId(e.target.value)}
            >
              <option value="">{t("agents.classes.pickClass")}</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.displayName}
                </option>
              ))}
            </select>
            <select
              className="input"
              value={applyTarget}
              onChange={(e) => setApplyTarget(e.target.value)}
            >
              <option value="">{t("agents.classes.pickAgent")}</option>
              {profiles.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.displayName ?? p.name}
                </option>
              ))}
            </select>
            <button
              className="btn btn-primary btn-sm"
              onClick={handleApply}
              disabled={busy || !applyClassId || !applyTarget}
            >
              <Download size={13} />
              {t("agents.classes.apply")}
            </button>
          </div>
        </div>
      </div>
    </AppModal>
  );
}

export default ClassesModal;

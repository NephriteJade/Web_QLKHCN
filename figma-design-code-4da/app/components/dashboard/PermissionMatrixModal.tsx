import { useEffect, useState } from "react";
import { accountsApi } from "@/api/accounts.api";
import { trData, type Language, type TranslationDictionary } from "@/i18n/translations";
import type {
  AccountRecord,
  PermissionModuleKey,
  Role,
  RolePermissionMap,
} from "@/types";

const MODULE_KEYS: PermissionModuleKey[] = [
  "overview",
  "courses",
  "publications",
  "master-guide",
  "bachelor-guide",
  "student-research",
  "lecturer-topics",
  "phd",
  "lecturer-info",
  "certificate",
  "accounts",
  "conference",
];

function buildRolePreset(role: Role): RolePermissionMap {
  const allTrue = { create: true, edit: true, delete: true, approve: true };
  const editOnly = { create: true, edit: true, delete: false, approve: false };
  const readOnly = { create: false, edit: false, delete: false, approve: false };
  const presets: Record<Role, RolePermissionMap> = {
    admin: Object.fromEntries(MODULE_KEYS.map((k) => [k, { ...allTrue }])) as RolePermissionMap,
    teacher: {
      overview: { ...editOnly },
      courses: { ...readOnly },
      publications: { ...editOnly },
      "master-guide": { ...editOnly },
      "bachelor-guide": { ...editOnly },
      "student-research": { ...editOnly },
      "lecturer-topics": { ...editOnly },
      phd: { ...readOnly },
      "lecturer-info": { ...readOnly },
      certificate: { ...readOnly },
      accounts: { ...readOnly },
      conference: { ...readOnly },
    },
    student: {
      overview: { ...editOnly },
      courses: { ...readOnly },
      publications: { ...readOnly },
      "master-guide": { ...readOnly },
      "bachelor-guide": { ...readOnly },
      "student-research": { ...editOnly },
      "lecturer-topics": { ...readOnly },
      phd: { ...readOnly },
      "lecturer-info": { ...readOnly },
      certificate: { ...readOnly },
      accounts: { ...readOnly },
      conference: { ...readOnly },
    },
  };
  return presets[role];
}

export function PermissionMatrixModal({
  target,
  lang,
  t,
  onClose,
  onSave,
}: {
  target: AccountRecord | null;
  lang: Language;
  t: TranslationDictionary;
  onClose: () => void;
  onSave: (target: AccountRecord, role: Role, modules: RolePermissionMap) => Promise<void>;
}) {
  const [draftRole, setDraftRole] = useState<Role>("student");
  const [draftModules, setDraftModules] = useState<RolePermissionMap>(() => buildRolePreset("student"));
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!target) return;
    const id = target.id || target.stt;
    const fallbackRole = target.roleKey || "student";
    setDraftRole(fallbackRole);
    setDraftModules(buildRolePreset(fallbackRole));

    accountsApi
      .getPermissions(id)
      .then((res) => {
        setDraftRole(res.effectiveRole);
        setDraftModules(res.modules);
      })
      .catch(() => {});
  }, [target]);

  if (!target) return null;

  const modLabels: Record<PermissionModuleKey, string> = {
    overview: t.nav.overview,
    courses: t.nav.courses,
    publications: t.nav.publications,
    "master-guide": t.nav.masterGuide,
    "bachelor-guide": t.nav.bachelorGuide,
    "student-research": t.nav.studentResearch,
    "lecturer-topics": t.nav.lecturerTopics,
    phd: t.nav.phd,
    "lecturer-info": t.nav.lecturerInfo,
    certificate: t.nav.certificate,
    accounts: t.nav.accounts,
    conference: t.nav.conference,
  };

  return (
    <div className="course-modal-backdrop" onClick={onClose}>
      <div className="course-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-sticky-head">
          <div className="crud-modal-header modal-header-compact">
            <h3 className="course-modal-title">{t.permissions.managePermTitle}</h3>
            <button type="button" className="crud-modal-close" onClick={onClose} aria-label={t.close}>
              ✕
            </button>
          </div>
          <div className="perm-user-banner">
            <div>
              <div className="perm-user-name">
                {target.fullName ? trData(target.fullName, lang) : target.code}
              </div>
              <div className="perm-user-sub">
                {target.code} · {target.email}
              </div>
            </div>
            <select
              className="select-filter-dropdown"
              value={draftRole}
              onChange={(e) => {
                const next = e.target.value as Role;
                setDraftRole(next);
                setDraftModules(buildRolePreset(next));
              }}
            >
              <option value="admin">{t.adminRole}</option>
              <option value="teacher">{t.teacherRole}</option>
              <option value="student">{t.studentRole}</option>
            </select>
          </div>
        </div>

        <div className="modal-tab-content">
          <table className="perm-table">
            <thead>
              <tr>
                <th>{t.permissions.permModuleCol}</th>
                <th>{t.permissions.permCreateCol}</th>
                <th>{t.permissions.permEditCol}</th>
                <th>{t.permissions.permDeleteCol}</th>
              </tr>
            </thead>
            <tbody>
              {MODULE_KEYS.map((mod) => {
                const mPerm = draftModules[mod];
                return (
                  <tr key={mod}>
                    <td>{modLabels[mod]}</td>
                    {(["create", "edit", "delete"] as const).map((action) => (
                      <td key={action}>
                        <input
                          type="checkbox"
                          checked={Boolean(mPerm?.[action])}
                          onChange={(e) =>
                            setDraftModules((prev) => ({
                              ...prev,
                              [mod]: { ...prev[mod], [action]: e.target.checked },
                            }))
                          }
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="modal-footer-actions">
          <button type="button" className="btn-modal-cancel" onClick={onClose}>
            {t.cancel}
          </button>
          <button
            type="button"
            className="btn-modal-submit"
            disabled={isSaving}
            onClick={async () => {
              setIsSaving(true);
              try {
                await onSave(target, draftRole, draftModules);
              } finally {
                setIsSaving(false);
              }
            }}
          >
            {t.save}
          </button>
        </div>
      </div>
    </div>
  );
}

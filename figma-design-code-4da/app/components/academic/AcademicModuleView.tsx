import { useEffect, useState } from "react";
import type { AcademicModuleKey } from "@/api/modules.api";
import { TableList } from "@/components/shared/table/TableList";
import { ACADEMIC_MODULE_REGISTRY } from "@/forms/module-registry";
import type { CrudModalConfig } from "@/forms/module-schema.types";
import { useAcademicModule } from "@/hooks/useModuleCrud";
import { trData, type Language, type TranslationDictionary } from "@/i18n/translations";
import { errorMessage } from "@/lib/errors";
import type { ConferenceRegistrationStatus, ModulePermission, OverviewStatistics, User } from "@/types";

interface AcademicModuleViewProps {
  moduleKey: AcademicModuleKey;
  user: User;
  lang: Language;
  t: TranslationDictionary;
  permission: ModulePermission;
  stats?: OverviewStatistics;
  onOpenModal: (modal: CrudModalConfig) => void;
  onRequestDelete: (label: string, onConfirm: () => Promise<void>) => void;
  onRequestSupplement: (label: string, onConfirm: (note: string) => Promise<void>) => void;
  onToast: (msg: string) => void;
}

export function AcademicModuleView({
  moduleKey,
  user,
  lang,
  t,
  permission,
  stats,
  onOpenModal,
  onRequestDelete,
  onRequestSupplement,
  onToast,
}: AcademicModuleViewProps) {
  const cfg = ACADEMIC_MODULE_REGISTRY[moduleKey];
  const crud = useAcademicModule<{ id?: string; stt: string }>(moduleKey);
  const [search, setSearch] = useState("");
  const [filterVal, setFilterVal] = useState("all");
  const [selected, setSelected] = useState<{ id?: string; stt: string } | null>(null);
  const [registrationByKey, setRegistrationByKey] = useState<
    Record<string, ConferenceRegistrationStatus>
  >({});

  useEffect(() => {
    setSearch("");
    setFilterVal("all");
    setSelected(null);
    setRegistrationByKey({});
  }, [moduleKey]);

  const ctx = { t, lang, user, stats };
  const isConference = moduleKey === "conference";
  const isProjectModule =
    moduleKey === "student-research" || moduleKey === "lecturer-topics";
  const recordKey = (item: { id?: string; stt: string }) =>
    cfg.recordId?.(item) || item.id || item.stt;
  // SRS: Sinh viên chỉ được tra cứu Công bố khoa học (read-only).
  const readOnlyPublications = moduleKey === "publications" && user.role === "student";
  const moduleItems = isConference
    ? crud.items.map((item) => {
        const key = recordKey(item);
        return {
          ...item,
          registrationStatus:
            registrationByKey[key] ??
            (item as { registrationStatus?: ConferenceRegistrationStatus }).registrationStatus ??
            "open",
        };
      })
    : crud.items;
  const canCreate = readOnlyPublications ? false : permission.create;
  const canDelete = readOnlyPublications ? false : permission.delete;
  const canEdit = readOnlyPublications
    ? false
    : cfg.canEditRow
      ? (row: { id?: string; stt: string }) => Boolean(permission.edit && cfg.canEditRow!(row, user))
      : permission.edit;

  const handleConferenceRegChange = async (
    item: { id?: string; stt: string },
    next: ConferenceRegistrationStatus,
  ) => {
    const key = recordKey(item);
    const hadOverride = key in registrationByKey;
    const prevOverride = registrationByKey[key];
    setRegistrationByKey((prev) => ({ ...prev, [key]: next }));
    try {
      const res = await crud.setConferenceRegistration(item.id || key, next);
      if (selected && recordKey(selected) === key) {
        setSelected(res.item);
      }
      onToast(t.conference.registrationUpdated);
    } catch (err) {
      setRegistrationByKey((prev) => {
        const copy = { ...prev };
        if (hadOverride && prevOverride !== undefined) copy[key] = prevOverride;
        else delete copy[key];
        return copy;
      });
      onToast(errorMessage(err));
    }
  };

  const baseColumns = cfg.columns(ctx);
  const columns = isConference
    ? baseColumns.map((col) =>
        col.key !== "registrationStatus"
          ? col
          : {
              ...col,
              render: (item: { id?: string; stt: string }) => {
                const key = recordKey(item);
                const current =
                  registrationByKey[key] ??
                  (item as { registrationStatus?: ConferenceRegistrationStatus }).registrationStatus ??
                  "open";
                return (
                  <select
                    className={`conf-reg-select conf-reg-select--${current}`}
                    value={current}
                    aria-label={t.conference.colRegistration}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) =>
                      handleConferenceRegChange(
                        item,
                        e.target.value as ConferenceRegistrationStatus,
                      )
                    }
                  >
                    <option value="open">{t.statuses.register}</option>
                    <option value="registered">{t.statuses.registered}</option>
                    <option value="declined">{t.statuses.declined}</option>
                  </select>
                );
              },
            },
      )
    : baseColumns;

  const checkSubmitProject = (item: { id?: string; stt: string }) => {
    if (!isProjectModule) return false;
    const rec = item as Record<string, unknown>;
    if (rec.status === "done" || rec.approvalStatus === "approved") return false;
    if (user.role === "admin") return true;
    const canModify =
      (permission.create || permission.edit) &&
      (!cfg.canEditRow || cfg.canEditRow(item, user));
    return Boolean(canModify);
  };

  const handleSubmitProject = async (item: { id?: string; stt: string }) => {
    try {
      const res = await crud.submitProjectItem(recordKey(item));
      setSelected(res.item);
      onToast(t.crud.submitProjectSuccess);
    } catch (err) {
      onToast(errorMessage(err));
    }
  };

  return (
    <TableList
      breadcrumbLabel={cfg.breadcrumbLabel(ctx)}
      title={cfg.title(ctx)}
      data={moduleItems}
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder={cfg.searchPlaceholder(ctx)}
      searchPredicate={(item, q) => cfg.searchPredicate(item, q, ctx)}
      filter={{
        value: filterVal,
        onChange: setFilterVal,
        options: cfg.filterOptions(ctx),
        predicate: cfg.filterPredicate,
      }}
      topSlot={cfg.topSlot?.(ctx)}
      canCreate={canCreate}
      canEdit={canEdit}
      canDelete={canDelete}
      extraRowActions={
        isProjectModule
          ? (item) =>
              checkSubmitProject(item) ? (
                <button
                  type="button"
                  className="table-action-icon vju-text-success"
                  title={t.crud.submitProjectBtn}
                  onClick={() => void handleSubmitProject(item)}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 2 11 13" />
                    <path d="m22 2-7 20-4-9-9-4Z" />
                  </svg>
                </button>
              ) : null
          : undefined
      }
      selectedItem={selected}
      onSelectItem={setSelected}
      columns={columns}
      detailTitle={(item) => cfg.detailTitle(item, ctx)}
      detailFields={cfg.detailFields(ctx)}
      showApproval={Boolean(cfg.showApproval)}
      canApprove={user.role === "admin"}
      canSubmitProject={checkSubmitProject}
      onSubmitProject={handleSubmitProject}
      onApprove={async (item) => {
        try {
          const res = await crud.approveItem(recordKey(item));
          setSelected(res.item);
          onToast(t.approval.approveSuccess);
        } catch (err) {
          onToast(errorMessage(err));
        }
      }}
      onRequestSupplement={(item) => {
        const label = cfg.recordLabel(item);
        onRequestSupplement(label, async (note) => {
          try {
            const res = await crud.requestSupplement(recordKey(item), note);
            setSelected(res.item);
            onToast(t.approval.supplementSuccess);
          } catch (err) {
            onToast(errorMessage(err));
          }
        });
      }}
      onAddNew={() =>
        onOpenModal({
          title: cfg.modalTitleAdd(ctx),
          tabs: cfg.modalTabs(ctx),
          showUpload: cfg.showUpload,
          editingId: null,
          initialValues: cfg.initialAddValues,
          fields: cfg.addFields(ctx),
          validate: (vals) =>
            cfg.validate ? cfg.validate(vals, ctx, crud.items, null) : null,
          onSave: async (vals) => {
            const payload = cfg.normalizePayload(vals, ctx);
            const res = await crud.createItem(payload);
            setSelected(res.item);
            onToast(t.crud.addedSuccess);
          },
        })
      }
      onEdit={(item) =>
        onOpenModal({
          title: cfg.modalTitleEdit(ctx),
          tabs: cfg.modalTabs(ctx),
          showUpload: cfg.showUpload,
          editingId: recordKey(item),
          initialValues: item as Record<string, unknown>,
          fields: cfg.editFields(ctx),
          validate: (vals) =>
            cfg.validate
              ? cfg.validate(vals, ctx, crud.items, recordKey(item))
              : null,
          onSave: async (vals, editingId) => {
            if (!editingId) return;
            const payload = cfg.normalizePayload(vals, ctx);
            const res = await crud.updateItem(editingId, payload);
            setSelected(res.item);
            onToast(t.crud.updatedSuccess);
          },
        })
      }
      onDelete={(item) => {
        const label = trData(cfg.recordLabel(item), lang);
        onRequestDelete(label, async () => {
          try {
            await crud.deleteItem(recordKey(item));
            if (selected?.stt === item.stt) setSelected(null);
            onToast(t.crud.deletedSuccess);
          } catch (err) {
            onToast(errorMessage(err));
          }
        });
      }}
      csvFileName={cfg.title(ctx)}
      lang={lang}
      t={t}
    />
  );
}

import { useEffect, useState } from "react";
import type { AcademicModuleKey } from "@/api/modules.api";
import { TableList } from "@/components/shared/table/TableList";
import { ACADEMIC_MODULE_REGISTRY } from "@/forms/module-registry";
import type { CrudModalConfig } from "@/forms/module-schema.types";
import { useAcademicModule } from "@/hooks/useModuleCrud";
import { trData, type Language, type TranslationDictionary } from "@/i18n/translations";
import { errorMessage } from "@/lib/errors";
import type { ModulePermission, OverviewStatistics, User } from "@/types";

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

  useEffect(() => {
    setSearch("");
    setFilterVal("all");
    setSelected(null);
  }, [moduleKey]);

  const ctx = { t, lang, user, stats };
  const isConference = moduleKey === "conference";
  const canCreate = isConference ? user.role === "admin" : permission.create;
  const canDelete = isConference ? user.role === "admin" : permission.delete;
  const canEdit = isConference
    ? user.role === "admin"
    : cfg.canEditRow
      ? (row: { id?: string; stt: string }) => Boolean(permission.edit && cfg.canEditRow!(row, user))
      : permission.edit;

  return (
    <TableList
      breadcrumbLabel={cfg.breadcrumbLabel(ctx)}
      title={cfg.title(ctx)}
      data={crud.items}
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
      selectedItem={selected}
      onSelectItem={setSelected}
      columns={cfg.columns(ctx)}
      detailTitle={(item) => cfg.detailTitle(item, ctx)}
      detailFields={cfg.detailFields(ctx)}
      showApproval={Boolean(cfg.showApproval)}
      canApprove={user.role === "admin"}
      onApprove={async (item) => {
        try {
          const res = await crud.approveItem(item.id || item.stt);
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
            const res = await crud.requestSupplement(item.id || item.stt, note);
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
          onSave: async (vals) => {
            try {
              const payload = cfg.normalizePayload(vals, ctx);
              const res = await crud.createItem(payload);
              setSelected(res.item);
              onToast(t.crud.addedSuccess);
            } catch (err) {
              onToast(errorMessage(err));
            }
          },
        })
      }
      onEdit={(item) =>
        onOpenModal({
          title: cfg.modalTitleEdit(ctx),
          tabs: cfg.modalTabs(ctx),
          showUpload: cfg.showUpload,
          editingId: item.id || item.stt,
          initialValues: item as Record<string, unknown>,
          fields: cfg.editFields(ctx),
          onSave: async (vals, editingId) => {
            if (!editingId) return;
            try {
              const payload = cfg.normalizePayload(vals, ctx);
              const res = await crud.updateItem(editingId, payload);
              setSelected(res.item);
              onToast(t.crud.updatedSuccess);
            } catch (err) {
              onToast(errorMessage(err));
            }
          },
        })
      }
      onDelete={(item) => {
        const label = trData(cfg.recordLabel(item), lang);
        onRequestDelete(label, async () => {
          try {
            await crud.deleteItem(item.id || item.stt);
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

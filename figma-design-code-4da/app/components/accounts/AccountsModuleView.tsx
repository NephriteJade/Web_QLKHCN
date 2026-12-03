import { useState } from "react";
import { TableList } from "@/components/shared/table/TableList";
import type { CrudModalConfig } from "@/forms/module-schema.types";
import { useAccountsModule } from "@/hooks/useModuleCrud";
import { trData, type Language, type TranslationDictionary } from "@/i18n/translations";
import { errorMessage } from "@/lib/errors";
import type { AccountRecord, ModulePermission, User } from "@/types";

interface AccountsModuleViewProps {
  user: User;
  lang: Language;
  t: TranslationDictionary;
  permission: ModulePermission;
  onOpenModal: (modal: CrudModalConfig) => void;
  onEditSelfProfile: () => void;
  onOpenPermMatrix: (acc: AccountRecord) => void;
  onRequestDelete: (label: string, onConfirm: () => Promise<void>) => void;
  onToast: (msg: string) => void;
}

export function AccountsModuleView({
  user,
  lang,
  t,
  permission,
  onOpenModal,
  onEditSelfProfile,
  onOpenPermMatrix,
  onRequestDelete,
  onToast,
}: AccountsModuleViewProps) {
  const accountsCrud = useAccountsModule();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<AccountRecord | null>(null);

  const totalAccounts = accountsCrud.items.length;
  const activeAccounts = accountsCrud.items.filter((a) => a.status === "active").length;
  const lockedAccounts = accountsCrud.items.filter((a) => a.status === "locked").length;

  const accountFields = [
    { name: "unit", label: t.accounts.colUnit, tab: "t1", required: true },
    { name: "code", label: t.accounts.colCode, tab: "t1", required: true, placeholder: "GV-005" },
    { name: "email", label: t.accounts.colEmail, tab: "t1", required: true, placeholder: "user@vju.ac.vn" },
    {
      name: "role",
      label: t.accounts.colRole,
      tab: "t2",
      type: "select" as const,
      options: [
        { value: "Quản trị viên", label: trData("Quản trị viên", lang) },
        { value: "Giảng viên", label: trData("Giảng viên", lang) },
        { value: "Sinh viên", label: trData("Sinh viên", lang) },
      ],
    },
    {
      name: "status",
      label: t.accounts.colStatus,
      tab: "t3",
      type: "select" as const,
      options: [
        { value: "active", label: t.statuses.active },
        { value: "locked", label: t.statuses.locked },
      ],
    },
  ];

  return (
    <TableList<AccountRecord>
      breadcrumbLabel={t.nav.accounts}
      title={t.accounts.listTitle}
      data={accountsCrud.items}
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder={t.accounts.searchPlaceholder}
      searchPredicate={(acc, q) =>
        acc.unit.toLowerCase().includes(q) ||
        trData(acc.unit, lang).toLowerCase().includes(q) ||
        acc.code.toLowerCase().includes(q) ||
        acc.email.toLowerCase().includes(q)
      }
      filter={{
        value: statusFilter,
        onChange: setStatusFilter,
        options: [
          { value: "all", label: `${t.accounts.colStatus}: ${t.crud.all}` },
          { value: "active", label: t.statuses.active },
          { value: "locked", label: t.statuses.locked },
        ],
        predicate: (acc, f) => acc.status === f,
      }}
      canCreate={permission.create}
      canEdit={(acc) =>
        permission.edit ||
        acc.code.toLowerCase() === (user.code || "").toLowerCase() ||
        acc.email.toLowerCase() === (user.email || "").toLowerCase()
      }
      canDelete={permission.delete}
      extraRowActions={
        user.role === "admin"
          ? (acc) => (
              <button
                type="button"
                className="table-action-icon vju-text-wine"
                title={t.permissions.managePermBtn}
                onClick={() => onOpenPermMatrix(acc)}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </button>
            )
          : undefined
      }
      selectedItem={selected}
      onSelectItem={setSelected}
      topSlot={
        <div className="overview-kpi-grid-3">
          <div className="kpi-stat-card">
            <div className="kpi-stat-label">{t.accounts.totalLabel}</div>
            <div className="kpi-stat-number">{totalAccounts}</div>
            <span className="kpi-stat-sub">{t.accounts.totalSub}</span>
          </div>
          <div className="kpi-stat-card">
            <div className="kpi-stat-label">{t.accounts.activeLabel}</div>
            <div className="kpi-stat-number vju-text-success">{activeAccounts}</div>
            <span className="kpi-stat-sub">{t.accounts.activeSub}</span>
          </div>
          <div className="kpi-stat-card">
            <div className="kpi-stat-label">{t.accounts.lockedLabel}</div>
            <div className="kpi-stat-number vju-text-danger">{lockedAccounts}</div>
            <span className="kpi-stat-sub">{t.accounts.lockedSub}</span>
          </div>
        </div>
      }
      columns={[
        { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (acc) => acc.stt },
        {
          key: "unit",
          header: t.accounts.colUnit,
          render: (acc, sel) => <strong className={sel ? "vju-text-crimson" : undefined}>{trData(acc.unit, lang)}</strong>,
        },
        { key: "code", header: t.accounts.colCode, render: (acc) => acc.code },
        { key: "email", header: t.accounts.colEmail, render: (acc) => acc.email },
        { key: "role", header: t.accounts.colRole, render: (acc) => trData(acc.role, lang) },
        {
          key: "status",
          header: t.accounts.colStatus,
          render: (acc) => (
            <span className={`badge-tag-status ${acc.status === "active" ? "badge-tag-status--success" : "badge-tag-status--danger"}`}>
              {acc.status === "active" ? t.statuses.active : t.statuses.locked}
            </span>
          ),
        },
      ]}
      detailTitle={(acc) => `${acc.code} - ${acc.email}`}
      detailFields={[
        { label: t.accounts.colUnit, value: (acc) => trData(acc.unit, lang) },
        { label: t.accounts.colCode, value: (acc) => acc.code },
        { label: t.accounts.colEmail, value: (acc) => acc.email },
        { label: t.accounts.colRole, value: (acc) => trData(acc.role, lang) },
        { label: t.accounts.colStatus, value: (acc) => (acc.status === "active" ? t.statuses.active : t.statuses.locked), highlight: true },
      ]}
      onAddNew={() =>
        onOpenModal({
          title: `${t.crud.addTitlePrefix} ${t.accounts.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.accounts[0] },
            { id: "t2", label: t.modalTabs.accounts[1] },
            { id: "t3", label: t.modalTabs.accounts[2] },
          ],
          editingId: null,
          initialValues: { role: "Giảng viên", status: "active" },
          fields: accountFields,
          onSave: async (vals) => {
            try {
              const res = await accountsCrud.createItem(vals);
              setSelected(res.item);
              onToast(t.crud.addedSuccess);
            } catch (err) {
              onToast(errorMessage(err));
            }
          },
        })
      }
      onEdit={(acc) => {
        if (user.role !== "admin") {
          onEditSelfProfile();
          return;
        }
        onOpenModal({
          title: `${t.crud.editTitlePrefix} ${t.accounts.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.accounts[0] },
            { id: "t2", label: t.modalTabs.accounts[1] },
            { id: "t3", label: t.modalTabs.accounts[2] },
          ],
          editingId: acc.id || acc.stt,
          initialValues: acc as unknown as Record<string, unknown>,
          fields: accountFields,
          onSave: async (vals, editingId) => {
            if (!editingId) return;
            try {
              const res = await accountsCrud.updateItem(editingId, vals);
              setSelected(res.item);
              onToast(t.crud.updatedSuccess);
            } catch (err) {
              onToast(errorMessage(err));
            }
          },
        });
      }}
      onDelete={(acc) => {
        onRequestDelete(`${acc.code} (${acc.email})`, async () => {
          try {
            await accountsCrud.deleteItem(acc.id || acc.stt);
            if (selected?.stt === acc.stt) setSelected(null);
            onToast(t.crud.deletedSuccess);
          } catch (err) {
            onToast(errorMessage(err));
          }
        });
      }}
      csvFileName={t.accounts.listTitle}
      lang={lang}
      t={t}
    />
  );
}

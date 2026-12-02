import { useState } from "react";
import { TableList } from "@src/components/common/TableList";
import type { CrudHandle, SharedPageProps } from "@src/types";
import type { AccountRecord } from "@src/types";
import { trData } from "@src/utils/i18n";

interface AccountsPageProps extends SharedPageProps {
  crud: CrudHandle<AccountRecord>;
  onOpenPermissionModal: (acc: AccountRecord) => void;
  onOpenSelfProfileEditModal: () => void;
}

export function AccountsPage({
  user,
  currentLang,
  t,
  perm,
  setCrudModal,
  setDeleteConfirm,
  showToast,
  crud,
  onOpenPermissionModal,
  onOpenSelfProfileEditModal,
}: AccountsPageProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedAccount, setSelectedAccount] = useState<AccountRecord | null>(
    null,
  );

  const totalAccounts = crud.items.length;
  const activeAccounts = crud.items.filter((a) => a.status === "active").length;
  const lockedAccounts = crud.items.filter((a) => a.status === "locked").length;

  const isOwnAccount = (acc: AccountRecord) =>
    acc.code.toLowerCase() === (user.code || "").toLowerCase() ||
    acc.email.toLowerCase() === (user.email || "").toLowerCase();

  return (
    <TableList<AccountRecord>
      breadcrumbLabel={t.nav.accounts}
      title={t.accounts.listTitle}
      data={crud.items}
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder={t.accounts.searchPlaceholder}
      searchPredicate={(acc, q) =>
        acc.unit.toLowerCase().includes(q) ||
        trData(acc.unit, currentLang).toLowerCase().includes(q) ||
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
      canCreate={user.role === "admin" && perm("accounts").create}
      canEdit={(acc) =>
        (user.role === "admin" && perm("accounts").edit) || isOwnAccount(acc)
      }
      canDelete={user.role === "admin" && perm("accounts").delete}
      extraRowActions={
        user.role === "admin"
          ? (acc) => (
              <button
                type="button"
                className="table-action-icon"
                title={t.permissions.managePermBtn}
                onClick={() => onOpenPermissionModal(acc)}
                style={{ color: "#7a1a2a" }}
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </button>
            )
          : undefined
      }
      selectedItem={selectedAccount}
      onSelectItem={setSelectedAccount}
      topSlot={
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "16px",
            marginBottom: "20px",
          }}
        >
          <div className="kpi-stat-card">
            <div className="kpi-stat-label">{t.accounts.totalLabel}</div>
            <div className="kpi-stat-number">{totalAccounts}</div>
            <span className="kpi-stat-sub">{t.accounts.totalSub}</span>
          </div>
          <div className="kpi-stat-card">
            <div className="kpi-stat-label">{t.accounts.activeLabel}</div>
            <div className="kpi-stat-number" style={{ color: "#16a34a" }}>
              {activeAccounts}
            </div>
            <span className="kpi-stat-sub">{t.accounts.activeSub}</span>
          </div>
          <div className="kpi-stat-card">
            <div className="kpi-stat-label">{t.accounts.lockedLabel}</div>
            <div className="kpi-stat-number" style={{ color: "#e11d48" }}>
              {lockedAccounts}
            </div>
            <span className="kpi-stat-sub">{t.accounts.lockedSub}</span>
          </div>
        </div>
      }
      columns={[
        {
          key: "stt",
          header: t.crud.stt,
          className: "table-col-stt",
          render: (acc) => acc.stt,
        },
        {
          key: "unit",
          header: t.accounts.colUnit,
          render: (acc, sel) => (
            <strong style={{ color: sel ? "#BE123C" : "inherit" }}>
              {trData(acc.unit, currentLang)}
            </strong>
          ),
        },
        { key: "code", header: t.accounts.colCode, render: (acc) => acc.code },
        { key: "email", header: t.accounts.colEmail, render: (acc) => acc.email },
        {
          key: "role",
          header: t.accounts.colRole,
          render: (acc) => trData(acc.role, currentLang),
        },
        {
          key: "status",
          header: t.accounts.colStatus,
          render: (acc) => (
            <span
              className={`badge-tag-status ${
                acc.status === "active"
                  ? "badge-tag-status--success"
                  : "badge-tag-status--danger"
              }`}
            >
              {acc.status === "active" ? t.statuses.active : t.statuses.locked}
            </span>
          ),
        },
      ]}
      detailTitle={(acc) => `${acc.code} - ${acc.email}`}
      detailFields={[
        {
          label: t.accounts.colUnit,
          value: (acc) => trData(acc.unit, currentLang),
        },
        { label: t.accounts.colCode, value: (acc) => acc.code },
        { label: t.accounts.colEmail, value: (acc) => acc.email },
        {
          label: t.accounts.colRole,
          value: (acc) => trData(acc.role, currentLang),
        },
        {
          label: t.accounts.colStatus,
          value: (acc) =>
            acc.status === "active" ? t.statuses.active : t.statuses.locked,
          highlight: true,
        },
      ]}
      onAddNew={() =>
        setCrudModal({
          title: `${t.crud.addTitlePrefix} ${t.accounts.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.accounts[0] },
            { id: "t2", label: t.modalTabs.accounts[1] },
            { id: "t3", label: t.modalTabs.accounts[2] },
          ],
          editingStt: null,
          initialValues: { role: "Giảng viên", status: "active" },
          fields: [
            { name: "unit", label: t.accounts.colUnit, tab: "t1", required: true },
            { name: "code", label: t.accounts.colCode, tab: "t1", required: true, placeholder: "GV-005" },
            { name: "email", label: t.accounts.colEmail, tab: "t1", required: true, placeholder: "user@vju.ac.vn" },
            {
              name: "role",
              label: t.accounts.colRole,
              tab: "t2",
              type: "select",
              options: [
                { value: "Quản trị viên", label: trData("Quản trị viên", currentLang) },
                { value: "Giảng viên", label: trData("Giảng viên", currentLang) },
                { value: "Sinh viên", label: trData("Sinh viên", currentLang) },
              ],
            },
            {
              name: "status",
              label: t.accounts.colStatus,
              tab: "t3",
              type: "select",
              options: [
                { value: "active", label: t.statuses.active },
                { value: "locked", label: t.statuses.locked },
              ],
            },
          ],
          onSave: (vals, stt) => {
            const status = vals.status as AccountRecord["status"];
            const payload = {
              ...vals,
              status,
              statusText:
                status === "active" ? t.statuses.active : t.statuses.locked,
            } as Omit<AccountRecord, "stt">;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedAccount((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            } else {
              const created = crud.addItem(payload);
              setSelectedAccount(created);
              showToast(t.crud.addedSuccess);
            }
          },
        })
      }
      onEdit={(acc) => {
        if (user.role !== "admin") {
          onOpenSelfProfileEditModal();
          return;
        }
        setCrudModal({
          title: `${t.crud.editTitlePrefix} ${t.accounts.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.accounts[0] },
            { id: "t2", label: t.modalTabs.accounts[1] },
            { id: "t3", label: t.modalTabs.accounts[2] },
          ],
          editingStt: acc.stt,
          initialValues: acc,
          fields: [
            { name: "unit", label: t.accounts.colUnit, tab: "t1", required: true },
            { name: "code", label: t.accounts.colCode, tab: "t1", required: true },
            { name: "email", label: t.accounts.colEmail, tab: "t1", required: true },
            {
              name: "role",
              label: t.accounts.colRole,
              tab: "t2",
              type: "select",
              options: [
                { value: "Quản trị viên", label: trData("Quản trị viên", currentLang) },
                { value: "Giảng viên", label: trData("Giảng viên", currentLang) },
                { value: "Sinh viên", label: trData("Sinh viên", currentLang) },
              ],
            },
            {
              name: "status",
              label: t.accounts.colStatus,
              tab: "t3",
              type: "select",
              options: [
                { value: "active", label: t.statuses.active },
                { value: "locked", label: t.statuses.locked },
              ],
            },
          ],
          onSave: (vals, stt) => {
            const status = vals.status as AccountRecord["status"];
            const payload = {
              ...vals,
              status,
              statusText:
                status === "active" ? t.statuses.active : t.statuses.locked,
            } as Partial<AccountRecord>;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedAccount((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            }
          },
        });
      }}
      onDelete={(acc) =>
        setDeleteConfirm({
          itemLabel: `${acc.code} (${acc.email})`,
          onConfirm: () => {
            crud.deleteItem(acc.stt);
            if (selectedAccount?.stt === acc.stt) setSelectedAccount(null);
            setDeleteConfirm(null);
            showToast(t.crud.deletedSuccess);
          },
        })
      }
      t={t}
    />
  );
}

import { useState } from "react";
import { TableList } from "@src/components/common/TableList";
import type { CrudHandle, SharedPageProps } from "@src/pages/types";
import type { ConferenceRecord } from "@src/types";
import { trData } from "@src/utils/i18n";

interface ConferencesPageProps extends SharedPageProps {
  crud: CrudHandle<ConferenceRecord>;
}

export function ConferencesPage({
  user,
  currentLang,
  t,
  setCrudModal,
  setDeleteConfirm,
  showToast,
  crud,
}: ConferencesPageProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedConf, setSelectedConf] = useState<ConferenceRecord | null>(
    null,
  );

  const getConfStatusText = (status: ConferenceRecord["status"]) => {
    if (status === "open") return t.statuses.open;
    if (status === "upcoming") return t.statuses.upcoming;
    return t.statuses.ended;
  };

  return (
    <TableList<ConferenceRecord>
      breadcrumbLabel={t.nav.conference}
      title={t.conference.listTitle}
      data={crud.items}
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder={t.conference.searchPlaceholder}
      searchPredicate={(conf, q) =>
        conf.conference.toLowerCase().includes(q) ||
        trData(conf.conference, currentLang).toLowerCase().includes(q) ||
        conf.location.toLowerCase().includes(q) ||
        conf.field.toLowerCase().includes(q)
      }
      filter={{
        value: statusFilter,
        onChange: setStatusFilter,
        options: [
          { value: "all", label: `${t.conference.colStatus}: ${t.crud.all}` },
          { value: "open", label: t.statuses.open },
          { value: "upcoming", label: t.statuses.upcoming },
          { value: "ended", label: t.statuses.ended },
        ],
        predicate: (conf, f) => conf.status === f,
      }}
      canCreate={user.role === "admin"}
      canEdit={user.role === "admin"}
      canDelete={user.role === "admin"}
      selectedItem={selectedConf}
      onSelectItem={setSelectedConf}
      columns={[
        {
          key: "stt",
          header: t.crud.stt,
          className: "table-col-stt",
          render: (conf) => conf.stt,
        },
        {
          key: "conference",
          header: t.conference.colConference,
          render: (conf, sel) => (
            <strong style={{ color: sel ? "#BE123C" : "inherit" }}>
              {trData(conf.conference, currentLang)}
            </strong>
          ),
          csvValue: (conf) => trData(conf.conference, currentLang),
        },
        {
          key: "deadline",
          header: t.conference.colDeadline,
          render: (conf) => conf.deadline,
        },
        {
          key: "eventDates",
          header: t.conference.colEventDates,
          render: (conf) => conf.eventDates,
        },
        {
          key: "location",
          header: t.conference.colLocation,
          render: (conf) => trData(conf.location, currentLang),
          csvValue: (conf) => trData(conf.location, currentLang),
        },
        {
          key: "field",
          header: t.conference.colField,
          render: (conf) => trData(conf.field, currentLang),
          csvValue: (conf) => trData(conf.field, currentLang),
        },
        {
          key: "status",
          header: t.conference.colStatus,
          render: (conf) => (
            <span
              className={`badge-tag-status ${
                conf.status === "ended"
                  ? "badge-tag-status--success"
                  : conf.status === "upcoming"
                    ? "badge-tag-status--info"
                    : "badge-tag-status--warning"
              }`}
            >
              {getConfStatusText(conf.status)}
            </span>
          ),
          csvValue: (conf) => getConfStatusText(conf.status),
        },
      ]}
      detailTitle={(conf) => trData(conf.conference, currentLang)}
      detailFields={[
        {
          label: t.conference.colConference,
          value: (conf) => trData(conf.conference, currentLang),
        },
        {
          label: t.conference.colOrganizer,
          value: (conf) => conf.organizer || "—",
        },
        { label: t.conference.colDeadline, value: (conf) => conf.deadline },
        { label: t.conference.colEventDates, value: (conf) => conf.eventDates },
        {
          label: t.conference.colLocation,
          value: (conf) => trData(conf.location, currentLang),
        },
        {
          label: t.conference.colField,
          value: (conf) => trData(conf.field, currentLang),
        },
        {
          label: t.conference.colStatus,
          value: (conf) => getConfStatusText(conf.status),
          highlight: true,
        },
      ]}
      onAddNew={() =>
        setCrudModal({
          title: `${t.crud.addTitlePrefix} ${t.conference.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.conference[0] },
            { id: "t2", label: t.modalTabs.conference[1] },
            { id: "t3", label: t.modalTabs.conference[2] },
          ],
          editingStt: null,
          initialValues: { status: "open" },
          fields: [
            { name: "conference", label: t.conference.colConference, tab: "t1", required: true },
            { name: "organizer", label: t.conference.colOrganizer, tab: "t1", required: false },
            { name: "field", label: t.conference.colField, tab: "t1", required: true },
            { name: "deadline", label: t.conference.colDeadline, tab: "t2", type: "date", required: true, placeholder: "20/11/2025" },
            { name: "eventDates", label: t.conference.colEventDates, tab: "t2", type: "date", required: true, placeholder: "15-17/12/2025" },
            { name: "location", label: t.conference.colLocation, tab: "t2", required: true, placeholder: "Tokyo, Nhật Bản" },
            {
              name: "status",
              label: t.conference.colStatus,
              tab: "t3",
              type: "select",
              options: [
                { value: "open", label: t.statuses.open },
                { value: "upcoming", label: t.statuses.upcoming },
                { value: "ended", label: t.statuses.ended },
              ],
            },
          ],
          onSave: (vals, stt) => {
            const status = vals.status as ConferenceRecord["status"];
            const payload = {
              ...vals,
              status,
              statusText: getConfStatusText(status),
            } as Omit<ConferenceRecord, "stt">;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedConf((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            } else {
              const created = crud.addItem(payload);
              setSelectedConf(created);
              showToast(t.crud.addedSuccess);
            }
          },
        })
      }
      onEdit={(conf) =>
        setCrudModal({
          title: `${t.crud.editTitlePrefix} ${t.conference.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.conference[0] },
            { id: "t2", label: t.modalTabs.conference[1] },
            { id: "t3", label: t.modalTabs.conference[2] },
          ],
          editingStt: conf.stt,
          initialValues: conf,
          fields: [
            { name: "conference", label: t.conference.colConference, tab: "t1", required: true },
            { name: "organizer", label: t.conference.colOrganizer, tab: "t1", required: false },
            { name: "field", label: t.conference.colField, tab: "t1", required: true },
            { name: "deadline", label: t.conference.colDeadline, tab: "t2", type: "date", required: true },
            { name: "eventDates", label: t.conference.colEventDates, tab: "t2", type: "date", required: true },
            { name: "location", label: t.conference.colLocation, tab: "t2", required: true },
            {
              name: "status",
              label: t.conference.colStatus,
              tab: "t3",
              type: "select",
              options: [
                { value: "open", label: t.statuses.open },
                { value: "upcoming", label: t.statuses.upcoming },
                { value: "ended", label: t.statuses.ended },
              ],
            },
          ],
          onSave: (vals, stt) => {
            const status = vals.status as ConferenceRecord["status"];
            const payload = {
              ...vals,
              status,
              statusText: getConfStatusText(status),
            } as Partial<ConferenceRecord>;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedConf((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            }
          },
        })
      }
      onDelete={(conf) =>
        setDeleteConfirm({
          itemLabel: trData(conf.conference, currentLang),
          onConfirm: () => {
            crud.deleteItem(conf.stt);
            if (selectedConf?.stt === conf.stt) setSelectedConf(null);
            setDeleteConfirm(null);
            showToast(t.crud.deletedSuccess);
          },
        })
      }
      csvFileName={t.conference.listTitle}
      lang={currentLang}
      t={t}
    />
  );
}

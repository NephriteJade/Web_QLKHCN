import { useState } from "react";
import { OverviewCharts } from "@src/components/common/OverviewCharts";
import { TableList } from "@src/components/common/TableList";
import type { CrudHandle, SharedPageProps } from "@src/pages/types";
import type { DashboardStats, OverviewTask } from "@src/types";
import { trData } from "@src/utils/i18n";

interface OverviewPageProps extends SharedPageProps {
  crud: CrudHandle<OverviewTask>;
  stats: DashboardStats;
}

export function OverviewPage({
  currentLang,
  t,
  perm,
  setCrudModal,
  setDeleteConfirm,
  showToast,
  crud,
  stats,
}: OverviewPageProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedTask, setSelectedTask] = useState<OverviewTask | null>(null);

  const getStatusText = (status: OverviewTask["status"]) => {
    if (status === "need_supplement") return t.statuses.need_supplement;
    if (status === "processing") return t.statuses.processing;
    if (status === "on_time") return t.statuses.on_time;
    return t.statuses.done;
  };

  return (
    <TableList<OverviewTask>
      breadcrumbLabel={t.nav.overview}
      title={t.overview.upcomingTasks}
      data={crud.items}
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder={t.overview.searchTasks}
      searchPredicate={(task, q) =>
        task.title.toLowerCase().includes(q) ||
        trData(task.title, currentLang).toLowerCase().includes(q) ||
        task.department.toLowerCase().includes(q) ||
        task.assignee.toLowerCase().includes(q)
      }
      filter={{
        value: statusFilter,
        onChange: setStatusFilter,
        options: [
          { value: "all", label: `${t.overview.colStatus}: ${t.crud.all}` },
          { value: "need_supplement", label: t.statuses.need_supplement },
          { value: "processing", label: t.statuses.processing },
          { value: "on_time", label: t.statuses.on_time },
          { value: "done", label: t.statuses.done },
        ],
        predicate: (task, f) => task.status === f,
      }}
      canCreate={perm("overview").create}
      canEdit={perm("overview").edit}
      canDelete={perm("overview").delete}
      selectedItem={selectedTask}
      onSelectItem={setSelectedTask}
      topSlot={<OverviewCharts stats={stats} t={t} />}
      columns={[
        {
          key: "stt",
          header: t.crud.stt,
          className: "table-col-stt",
          render: (task) => task.stt,
        },
        {
          key: "title",
          header: t.overview.colTaskName,
          render: (task, sel) => (
            <strong style={{ color: sel ? "#BE123C" : "inherit" }}>
              {trData(task.title, currentLang)}
            </strong>
          ),
        },
        {
          key: "department",
          header: t.overview.colModule,
          render: (task) => trData(task.department, currentLang),
        },
        {
          key: "assignee",
          header: t.overview.colAssignee,
          render: (task) => trData(task.assignee, currentLang),
        },
        {
          key: "deadline",
          header: t.overview.colDeadline,
          render: (task) => task.deadline,
        },
        {
          key: "status",
          header: t.overview.colStatus,
          render: (task) => (
            <span
              className={`badge-tag-status ${
                task.status === "done"
                  ? "badge-tag-status--success"
                  : task.status === "on_time"
                    ? "badge-tag-status--info"
                    : task.status === "processing"
                      ? "badge-tag-status--warning"
                      : "badge-tag-status--danger"
              }`}
            >
              {getStatusText(task.status)}
            </span>
          ),
        },
      ]}
      detailTitle={(task) => trData(task.title, currentLang)}
      detailFields={[
        {
          label: t.overview.colModule,
          value: (task) => trData(task.department, currentLang),
        },
        {
          label: t.overview.colAssignee,
          value: (task) => trData(task.assignee, currentLang),
        },
        { label: t.overview.colDeadline, value: (task) => task.deadline },
        {
          label: t.overview.colStatus,
          value: (task) => getStatusText(task.status),
          highlight: true,
        },
      ]}
      onAddNew={() =>
        setCrudModal({
          title: `${t.crud.addTitlePrefix} ${t.overview.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.overview[0] },
            { id: "t2", label: t.modalTabs.overview[1] },
            { id: "t3", label: t.modalTabs.overview[2] },
          ],
          editingStt: null,
          initialValues: { status: "processing" },
          fields: [
            { name: "title", label: t.overview.colTaskName, tab: "t1", required: true },
            { name: "department", label: t.overview.colModule, tab: "t2", required: true },
            { name: "assignee", label: t.overview.colAssignee, tab: "t2", required: true },
            {
              name: "deadline",
              label: t.overview.colDeadline,
              tab: "t3",
              type: "date",
              required: true,
              placeholder: "30/10/2025",
            },
            {
              name: "status",
              label: t.overview.colStatus,
              tab: "t3",
              type: "select",
              options: [
                { value: "need_supplement", label: t.statuses.need_supplement },
                { value: "processing", label: t.statuses.processing },
                { value: "on_time", label: t.statuses.on_time },
                { value: "done", label: t.statuses.done },
              ],
            },
          ],
          onSave: (vals, stt) => {
            const status = vals.status as OverviewTask["status"];
            const payload = {
              ...vals,
              status,
              statusText: getStatusText(status),
            } as Omit<OverviewTask, "stt">;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedTask((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            } else {
              const created = crud.addItem(payload);
              setSelectedTask(created);
              showToast(t.crud.addedSuccess);
            }
          },
        })
      }
      onEdit={(task) =>
        setCrudModal({
          title: `${t.crud.editTitlePrefix} ${t.overview.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.overview[0] },
            { id: "t2", label: t.modalTabs.overview[1] },
            { id: "t3", label: t.modalTabs.overview[2] },
          ],
          editingStt: task.stt,
          initialValues: task,
          fields: [
            { name: "title", label: t.overview.colTaskName, tab: "t1", required: true },
            { name: "department", label: t.overview.colModule, tab: "t2", required: true },
            { name: "assignee", label: t.overview.colAssignee, tab: "t2", required: true },
            {
              name: "deadline",
              label: t.overview.colDeadline,
              tab: "t3",
              type: "date",
              required: true,
            },
            {
              name: "status",
              label: t.overview.colStatus,
              tab: "t3",
              type: "select",
              options: [
                { value: "need_supplement", label: t.statuses.need_supplement },
                { value: "processing", label: t.statuses.processing },
                { value: "on_time", label: t.statuses.on_time },
                { value: "done", label: t.statuses.done },
              ],
            },
          ],
          onSave: (vals, stt) => {
            const status = vals.status as OverviewTask["status"];
            const payload = {
              ...vals,
              status,
              statusText: getStatusText(status),
            } as Partial<OverviewTask>;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedTask((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            }
          },
        })
      }
      onDelete={(task) =>
        setDeleteConfirm({
          itemLabel: trData(task.title, currentLang),
          onConfirm: () => {
            crud.deleteItem(task.stt);
            if (selectedTask?.stt === task.stt) setSelectedTask(null);
            setDeleteConfirm(null);
            showToast(t.crud.deletedSuccess);
          },
        })
      }
      t={t}
    />
  );
}

import { useMemo, useState } from "react";
import { TableList } from "@src/components/common/TableList";
import type { CrudHandle, SharedPageProps } from "@src/types";
import type { StudentResearchRecord } from "@src/types";
import { trData } from "@src/utils/i18n";
import {
  canEditOwnedRecord,
  recordInvolvesUser,
} from "@src/utils/permissions";

interface StudentResearchPageProps extends SharedPageProps {
  crud: CrudHandle<StudentResearchRecord>;
}

export function StudentResearchPage({
  user,
  currentLang,
  t,
  perm,
  setCrudModal,
  setDeleteConfirm,
  showToast,
  approveRecord,
  openSupplementRequest,
  crud,
}: StudentResearchPageProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedResearch, setSelectedResearch] =
    useState<StudentResearchRecord | null>(null);

  const getStatusText = (status: StudentResearchRecord["status"]) => {
    if (status === "doing") return t.statuses.doing_ungraded;
    if (status === "pending_report") return t.statuses.pending_report;
    return t.statuses.done;
  };

  const isOwnStudentResearch = (r: StudentResearchRecord) =>
    recordInvolvesUser(user, [r.students]);

  const isSupervisedByCurrentTeacher = (r: StudentResearchRecord) =>
    recordInvolvesUser(user, [r.supervisor]);

  const canEditStudentResearch = (r: StudentResearchRecord) => {
    if (user.role === "student") {
      return canEditOwnedRecord(
        user.role,
        isOwnStudentResearch(r),
        r.approvalStatus,
      );
    }
    if (user.role === "teacher") {
      return canEditOwnedRecord(
        user.role,
        isSupervisedByCurrentTeacher(r),
        r.approvalStatus,
      );
    }
    return canEditOwnedRecord(user.role, true, r.approvalStatus);
  };

  const visibleStudentResearch = useMemo<StudentResearchRecord[]>(() => {
    if (user.role === "student") {
      return crud.items.filter((r) => isOwnStudentResearch(r));
    }
    if (user.role === "teacher") {
      return crud.items.filter((r) => isSupervisedByCurrentTeacher(r));
    }
    return crud.items;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [crud.items, user]);

  return (
    <TableList<StudentResearchRecord>
      breadcrumbLabel={t.nav.studentResearch}
      title={t.studentResearch.listTitle}
      data={visibleStudentResearch}
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder={t.studentResearch.searchPlaceholder}
      searchPredicate={(r, q) =>
        r.topicName.toLowerCase().includes(q) ||
        trData(r.topicName, currentLang).toLowerCase().includes(q) ||
        r.students.toLowerCase().includes(q) ||
        r.supervisor.toLowerCase().includes(q)
      }
      filter={{
        value: statusFilter,
        onChange: setStatusFilter,
        options: [
          { value: "all", label: `${t.studentResearch.colStatus}: ${t.crud.all}` },
          { value: "doing", label: t.statuses.doing_ungraded },
          { value: "pending_report", label: t.statuses.pending_report },
          { value: "done", label: t.statuses.done },
        ],
        predicate: (r, f) => r.status === f,
      }}
      canCreate={perm("student-research").create}
      canEdit={canEditStudentResearch}
      canDelete={perm("student-research").delete}
      selectedItem={selectedResearch}
      onSelectItem={setSelectedResearch}
      columns={[
        {
          key: "stt",
          header: t.crud.stt,
          className: "table-col-stt",
          render: (r) => r.stt,
        },
        {
          key: "topicName",
          header: t.studentResearch.colTopic,
          render: (r, sel) => (
            <strong style={{ color: sel ? "#BE123C" : "inherit" }}>
              {trData(r.topicName, currentLang)}
            </strong>
          ),
          csvValue: (r) => trData(r.topicName, currentLang),
        },
        {
          key: "level",
          header: t.studentResearch.colLevel,
          render: (r) => trData(r.level, currentLang),
          csvValue: (r) => trData(r.level, currentLang),
        },
        {
          key: "status",
          header: t.studentResearch.colStatus,
          render: (r) => (
            <span
              className={`badge-tag-status ${
                r.status === "done"
                  ? "badge-tag-status--success"
                  : r.status === "doing"
                    ? "badge-tag-status--warning"
                    : "badge-tag-status--danger"
              }`}
            >
              {getStatusText(r.status)}
            </span>
          ),
          csvValue: (r) => getStatusText(r.status),
        },
        {
          key: "students",
          header: t.studentResearch.colStudents,
          render: (r) => r.students,
        },
        {
          key: "classCohort",
          header: t.studentResearch.colCohort,
          render: (r) => r.classCohort,
        },
        {
          key: "supervisor",
          header: t.studentResearch.colSupervisor,
          render: (r) => trData(r.supervisor, currentLang),
          csvValue: (r) => trData(r.supervisor, currentLang),
        },
      ]}
      detailTitle={(r) => trData(r.topicName, currentLang)}
      detailFields={[
        {
          label: t.studentResearch.colTopic,
          value: (r) => trData(r.topicName, currentLang),
        },
        { label: t.studentResearch.colStudents, value: (r) => r.students },
        { label: t.studentResearch.colCohort, value: (r) => r.classCohort },
        {
          label: t.studentResearch.colSupervisor,
          value: (r) => trData(r.supervisor, currentLang),
        },
        { label: t.studentResearch.colDuration, value: (r) => r.startDate },
        {
          label: t.studentResearch.colNotes,
          value: (r) => trData(r.notes, currentLang),
        },
      ]}
      onAddNew={() =>
        setCrudModal({
          title: `${t.crud.addTitlePrefix} ${t.studentResearch.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.studentResearch[0] },
            { id: "t2", label: t.modalTabs.studentResearch[1] },
            { id: "t3", label: t.modalTabs.studentResearch[2] },
          ],
          showUpload: true,
          editingStt: null,
          initialValues: {
            level: "Cấp trường",
            status: "doing",
            language: "Tiếng Việt",
            ...(user.role === "student" ? { students: user.fullName } : {}),
            ...(user.role === "teacher" ? { supervisor: user.fullName } : {}),
          },
          fields: [
            { name: "topicCode", label: t.studentResearch.colTopicCode, tab: "t1", placeholder: "SV-2025-01" },
            { name: "topicName", label: t.studentResearch.colTopic, tab: "t1", required: true },
            { name: "level", label: t.studentResearch.colLevel, tab: "t1" },
            { name: "field", label: t.studentResearch.colField, tab: "t1" },
            { name: "students", label: t.studentResearch.colStudents, tab: "t2", required: true },
            { name: "classCohort", label: t.studentResearch.colCohort, tab: "t2", required: true, placeholder: "BJS-K2022" },
            { name: "supervisor", label: t.studentResearch.colSupervisor, tab: "t2", required: true },
            {
              name: "language",
              label: t.studentResearch.colLanguage,
              tab: "t2",
              type: "select",
              options: [
                { value: "Tiếng Việt", label: trData("Tiếng Việt", currentLang) },
                { value: "Tiếng Anh", label: trData("Tiếng Anh", currentLang) },
                { value: "Tiếng Nhật", label: trData("Tiếng Nhật", currentLang) },
              ],
            },
            { name: "startDate", label: t.studentResearch.colDuration, tab: "t3", placeholder: "01/2025 - 12/2025" },
            { name: "reportDate", label: t.studentResearch.colReportDate, tab: "t3", type: "date", placeholder: "18/12/2025" },
            {
              name: "status",
              label: t.studentResearch.colStatus,
              tab: "t3",
              type: "select",
              options: [
                { value: "doing", label: t.statuses.doing_ungraded },
                { value: "pending_report", label: t.statuses.pending_report },
                { value: "done", label: t.statuses.done },
              ],
            },
            { name: "notes", label: t.studentResearch.colNotes, tab: "t3", type: "textarea" },
          ],
          onSave: (vals, stt) => {
            const status = vals.status as StudentResearchRecord["status"];
            const payload = {
              ...vals,
              language: vals.language || "Tiếng Việt",
              status,
              statusText: getStatusText(status),
            } as Omit<StudentResearchRecord, "stt">;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedResearch((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            } else {
              const created = crud.addItem(payload);
              setSelectedResearch(created);
              showToast(t.crud.addedSuccess);
            }
          },
        })
      }
      onEdit={(r) =>
        setCrudModal({
          title: `${t.crud.editTitlePrefix} ${t.studentResearch.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.studentResearch[0] },
            { id: "t2", label: t.modalTabs.studentResearch[1] },
            { id: "t3", label: t.modalTabs.studentResearch[2] },
          ],
          showUpload: true,
          editingStt: r.stt,
          initialValues: r,
          fields: [
            { name: "topicName", label: t.studentResearch.colTopic, tab: "t1", required: true },
            { name: "level", label: t.studentResearch.colLevel, tab: "t1" },
            { name: "students", label: t.studentResearch.colStudents, tab: "t2", required: true },
            { name: "classCohort", label: t.studentResearch.colCohort, tab: "t2", required: true },
            { name: "supervisor", label: t.studentResearch.colSupervisor, tab: "t2", required: true },
            { name: "startDate", label: t.studentResearch.colDuration, tab: "t3" },
            { name: "reportDate", label: t.studentResearch.colReportDate, tab: "t3", type: "date" },
            {
              name: "status",
              label: t.studentResearch.colStatus,
              tab: "t3",
              type: "select",
              options: [
                { value: "doing", label: t.statuses.doing_ungraded },
                { value: "pending_report", label: t.statuses.pending_report },
                { value: "done", label: t.statuses.done },
              ],
            },
            { name: "notes", label: t.studentResearch.colNotes, tab: "t3", type: "textarea" },
          ],
          onSave: (vals, stt) => {
            const status = vals.status as StudentResearchRecord["status"];
            const payload = {
              ...vals,
              status,
              statusText: getStatusText(status),
            } as Partial<StudentResearchRecord>;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedResearch((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            }
          },
        })
      }
      onDelete={(r) =>
        setDeleteConfirm({
          itemLabel: trData(r.topicName, currentLang),
          onConfirm: () => {
            crud.deleteItem(r.stt);
            if (selectedResearch?.stt === r.stt) setSelectedResearch(null);
            setDeleteConfirm(null);
            showToast(t.crud.deletedSuccess);
          },
        })
      }
      showApproval
      canApprove={user.role === "admin"}
      onApprove={(r) =>
        approveRecord(r, crud, setSelectedResearch, r.topicName, "student-research")
      }
      onRequestSupplement={(r) =>
        openSupplementRequest(
          r,
          crud,
          setSelectedResearch,
          r.topicName,
          "student-research",
        )
      }
      csvFileName={t.studentResearch.listTitle}
      lang={currentLang}
      t={t}
    />
  );
}

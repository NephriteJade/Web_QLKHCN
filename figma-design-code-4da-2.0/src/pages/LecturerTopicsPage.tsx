import { useMemo, useState } from "react";
import { TableList } from "@src/components/common/TableList";
import type { CrudHandle, SharedPageProps } from "@src/pages/types";
import type { FacultyTopicRecord } from "@src/types";
import { trData } from "@src/utils/i18n";
import { stripAcademicTitle } from "@src/utils/permissions";

interface LecturerTopicsPageProps extends SharedPageProps {
  crud: CrudHandle<FacultyTopicRecord>;
}

export function LecturerTopicsPage({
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
}: LecturerTopicsPageProps) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedTopic, setSelectedTopic] = useState<FacultyTopicRecord | null>(
    null,
  );

  const visibleLecturerTopics = useMemo<FacultyTopicRecord[]>(() => {
    if (user.role !== "teacher") return crud.items;
    const teacherName = stripAcademicTitle(user.fullName);
    return crud.items.filter((r) => {
      const involvedNames = [r.leader, r.title, r.members, r.unit]
        .filter(Boolean)
        .map((n) => stripAcademicTitle(n));
      const involved = involvedNames.some(
        (n) => n.toLowerCase() === teacherName.toLowerCase(),
      );
      const memberList = (r.members || "")
        .split(",")
        .map((m) => stripAcademicTitle(m))
        .filter(Boolean);
      const isMember = memberList.some(
        (m) => m.toLowerCase() === teacherName.toLowerCase(),
      );
      return involved || isMember;
    });
  }, [crud.items, user]);

  const canEditLecturerTopic = (r: FacultyTopicRecord) => {
    if (user.role === "admin") return true;
    if (user.role !== "teacher") return false;
    const approvalStatus = (r as any).approvalStatus as string | undefined;
    return approvalStatus !== "approved";
  };

  return (
    <TableList<FacultyTopicRecord>
      breadcrumbLabel={t.nav.lecturerTopics}
      title={t.lecturerTopics.listTitle}
      data={visibleLecturerTopics}
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder={t.lecturerTopics.searchPlaceholder}
      searchPredicate={(top, q) =>
        top.code.toLowerCase().includes(q) ||
        top.title.toLowerCase().includes(q) ||
        trData(top.title, currentLang).toLowerCase().includes(q) ||
        top.leader.toLowerCase().includes(q)
      }
      filter={{
        value: typeFilter,
        onChange: setTypeFilter,
        options: [
          {
            value: "all",
            label: `${t.lecturerTopics.colTopicType}: ${t.crud.all}`,
          },
          {
            value: "Đề tài nghiên cứu cấp cơ sở",
            label: trData("Đề tài nghiên cứu cấp cơ sở", currentLang),
          },
          {
            value: "Đề tài hợp tác quốc tế",
            label: trData("Đề tài hợp tác quốc tế", currentLang),
          },
        ],
        predicate: (top, f) => top.topicType === f,
      }}
      canCreate={perm("lecturer-topics").create}
      canEdit={canEditLecturerTopic}
      canDelete={perm("lecturer-topics").delete}
      selectedItem={selectedTopic}
      onSelectItem={setSelectedTopic}
      columns={[
        {
          key: "stt",
          header: t.crud.stt,
          className: "table-col-stt",
          render: (top) => top.stt,
        },
        {
          key: "codeTitle",
          header: t.lecturerTopics.colCodeTitle,
          render: (top) => (
            <>
              <span
                style={{
                  color: "#BE123C",
                  fontWeight: 700,
                  display: "block",
                  fontSize: 11,
                }}
              >
                {top.code}
              </span>
              <strong>{trData(top.title, currentLang)}</strong>
            </>
          ),
          csvValue: (top) => `${top.code} - ${trData(top.title, currentLang)}`,
        },
        {
          key: "leader",
          header: t.lecturerTopics.colLeader,
          render: (top) => trData(top.leader, currentLang),
          csvValue: (top) => trData(top.leader, currentLang),
        },
        {
          key: "unit",
          header: t.lecturerTopics.colUnit,
          render: (top) => trData(top.unit, currentLang),
          csvValue: (top) => trData(top.unit, currentLang),
        },
        {
          key: "duration",
          header: t.lecturerTopics.colDuration,
          render: (top) => top.duration,
        },
        {
          key: "evaluation",
          header: t.lecturerTopics.colEvaluation,
          render: (top) => trData(top.evaluation, currentLang),
          csvValue: (top) => trData(top.evaluation, currentLang),
        },
      ]}
      detailTitle={(top) => `${top.code} - ${trData(top.title, currentLang)}`}
      detailFields={[
        { label: t.lecturerTopics.colCode, value: (top) => top.code },
        {
          label: t.lecturerTopics.colLeader,
          value: (top) => trData(top.leader, currentLang),
        },
        {
          label: t.lecturerTopics.colUnit,
          value: (top) => trData(top.unit, currentLang),
        },
        { label: t.lecturerTopics.colDuration, value: (top) => top.duration },
        {
          label: t.lecturerTopics.colMembersCount,
          value: (top) => top.membersCount,
        },
        { label: t.lecturerTopics.colMembers, value: (top) => top.members },
        {
          label: t.lecturerTopics.colTopicType,
          value: (top) => trData(top.topicType, currentLang),
        },
        {
          label: t.lecturerTopics.colProofFile,
          value: (top) => trData(top.proofFile, currentLang),
          highlight: true,
        },
      ]}
      onAddNew={() =>
        setCrudModal({
          title: `${t.crud.addTitlePrefix} ${t.lecturerTopics.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.lecturerTopics[0] },
            { id: "t2", label: t.modalTabs.lecturerTopics[1] },
            { id: "t3", label: t.modalTabs.lecturerTopics[2] },
          ],
          showUpload: true,
          editingStt: null,
          initialValues: {
            membersCount: 3,
            evaluation: "Chưa xếp loại - Đang thực hiện",
            topicType: "Đề tài nghiên cứu cấp cơ sở",
          },
          fields: [
            { name: "code", label: t.lecturerTopics.colCode, tab: "t1", required: true, placeholder: "VJU-NH-2025-03" },
            { name: "title", label: t.lecturerTopics.colTitle, tab: "t1", required: true },
            { name: "topicType", label: t.lecturerTopics.colTopicType, tab: "t1" },
            { name: "leader", label: t.lecturerTopics.colLeader, tab: "t2", required: true },
            { name: "unit", label: t.lecturerTopics.colUnit, tab: "t2", required: true },
            { name: "membersCount", label: t.lecturerTopics.colMembersCount, tab: "t2", type: "number" },
            { name: "members", label: t.lecturerTopics.colMembers, tab: "t2" },
            { name: "duration", label: t.lecturerTopics.colDuration, tab: "t3", placeholder: "01/01/2025 - 31/12/2026" },
            { name: "evaluation", label: t.lecturerTopics.colEvaluation, tab: "t3" },
            { name: "proofFile", label: t.lecturerTopics.colProofFile, tab: "t3" },
          ],
          onSave: (vals, stt) => {
            const payload = {
              ...vals,
              reward: vals.reward || "Chưa có",
              acceptanceDate: vals.acceptanceDate || "15/12/2026 - dự kiến",
              projectProgram: vals.projectProgram || "Chiến lược KHCN VJU",
            } as Omit<FacultyTopicRecord, "stt">;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedTopic((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            } else {
              const created = crud.addItem(payload);
              setSelectedTopic(created);
              showToast(t.crud.addedSuccess);
            }
          },
        })
      }
      onEdit={(top) =>
        setCrudModal({
          title: `${t.crud.editTitlePrefix} ${t.lecturerTopics.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.lecturerTopics[0] },
            { id: "t2", label: t.modalTabs.lecturerTopics[1] },
            { id: "t3", label: t.modalTabs.lecturerTopics[2] },
          ],
          showUpload: true,
          editingStt: top.stt,
          initialValues: top,
          fields: [
            { name: "code", label: t.lecturerTopics.colCode, tab: "t1", required: true },
            { name: "title", label: t.lecturerTopics.colTitle, tab: "t1", required: true },
            { name: "topicType", label: t.lecturerTopics.colTopicType, tab: "t1" },
            { name: "leader", label: t.lecturerTopics.colLeader, tab: "t2", required: true },
            { name: "unit", label: t.lecturerTopics.colUnit, tab: "t2", required: true },
            { name: "membersCount", label: t.lecturerTopics.colMembersCount, tab: "t2", type: "number" },
            { name: "members", label: t.lecturerTopics.colMembers, tab: "t2" },
            { name: "duration", label: t.lecturerTopics.colDuration, tab: "t3" },
            { name: "evaluation", label: t.lecturerTopics.colEvaluation, tab: "t3" },
            { name: "proofFile", label: t.lecturerTopics.colProofFile, tab: "t3" },
          ],
          onSave: (vals, stt) => {
            if (stt) {
              crud.updateItem(stt, vals);
              setSelectedTopic((prev) =>
                prev?.stt === stt ? { ...prev, ...vals } : prev,
              );
              showToast(t.crud.updatedSuccess);
            }
          },
        })
      }
      onDelete={(top) =>
        setDeleteConfirm({
          itemLabel: `${top.code} - ${trData(top.title, currentLang)}`,
          onConfirm: () => {
            crud.deleteItem(top.stt);
            if (selectedTopic?.stt === top.stt) setSelectedTopic(null);
            setDeleteConfirm(null);
            showToast(t.crud.deletedSuccess);
          },
        })
      }
      showApproval
      canApprove={user.role === "admin"}
      onApprove={(top) =>
        approveRecord(top, crud, setSelectedTopic, top.title, "lecturer-topics")
      }
      onRequestSupplement={(top) =>
        openSupplementRequest(
          top,
          crud,
          setSelectedTopic,
          top.title,
          "lecturer-topics",
        )
      }
      csvFileName={t.lecturerTopics.listTitle}
      lang={currentLang}
      t={t}
    />
  );
}

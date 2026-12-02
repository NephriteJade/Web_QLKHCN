import { useMemo, useState } from "react";
import { TableList } from "@src/components/common/TableList";
import type { CrudHandle, SharedPageProps } from "@src/types";
import type {
  BachelorThesisRecord,
  MasterThesisRecord,
  PhdCandidateRecord,
} from "@src/types";
import { trData } from "@src/utils/i18n";
import {
  canEditOwnedRecord,
  recordInvolvesUser,
} from "@src/utils/permissions";

export function MasterGuidePage({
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
}: SharedPageProps & { crud: CrudHandle<MasterThesisRecord> }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedMaster, setSelectedMaster] =
    useState<MasterThesisRecord | null>(null);

  const getMasterStatusText = (status: MasterThesisRecord["status"]) => {
    if (status === "doing") return t.statuses.doing;
    if (status === "pending_defense") return t.statuses.pending_defense;
    return t.statuses.defended;
  };

  const isRelatedToCurrentTeacher = (m: MasterThesisRecord) =>
    recordInvolvesUser(user, [m.supervisor, m.coSupervisor]);

  const visibleMasterTheses = useMemo<MasterThesisRecord[]>(() => {
    if (user.role === "admin") return crud.items;
    if (user.role === "teacher") {
      return crud.items.filter((m) => isRelatedToCurrentTeacher(m));
    }
    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [crud.items, user]);

  const canEditMaster = (m: MasterThesisRecord) =>
    canEditOwnedRecord(
      user.role,
      isRelatedToCurrentTeacher(m),
      m.approvalStatus,
    );

  return (
    <TableList<MasterThesisRecord>
      breadcrumbLabel={t.nav.masterGuide}
      title={t.masterGuide.listTitle}
      data={visibleMasterTheses}
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder={t.masterGuide.searchPlaceholder}
      searchPredicate={(m, q) =>
        m.studentName.toLowerCase().includes(q) ||
        m.thesisName.toLowerCase().includes(q) ||
        trData(m.thesisName, currentLang).toLowerCase().includes(q) ||
        m.supervisor.toLowerCase().includes(q)
      }
      filter={{
        value: statusFilter,
        onChange: setStatusFilter,
        options: [
          { value: "all", label: `${t.masterGuide.colStatus}: ${t.crud.all}` },
          { value: "doing", label: t.statuses.doing },
          { value: "pending_defense", label: t.statuses.pending_defense },
          { value: "defended", label: t.statuses.defended },
        ],
        predicate: (m, f) => m.status === f,
      }}
      canCreate={perm("master-guide").create}
      canEdit={canEditMaster}
      canDelete={perm("master-guide").delete}
      selectedItem={selectedMaster}
      onSelectItem={setSelectedMaster}
      columns={[
        {
          key: "stt",
          header: t.crud.stt,
          className: "table-col-stt",
          render: (m) => m.stt,
        },
        {
          key: "studentName",
          header: t.masterGuide.colStudent,
          render: (m, sel) => (
            <strong style={{ color: sel ? "#BE123C" : "inherit" }}>
              {m.studentName}
            </strong>
          ),
        },
        {
          key: "thesisName",
          header: t.masterGuide.colThesis,
          render: (m) => trData(m.thesisName, currentLang),
          csvValue: (m) => trData(m.thesisName, currentLang),
        },
        {
          key: "classCohort",
          header: t.masterGuide.colCohort,
          render: (m) => m.classCohort,
        },
        {
          key: "status",
          header: t.masterGuide.colStatus,
          render: (m) => (
            <span
              className={`badge-tag-status ${
                m.status === "defended"
                  ? "badge-tag-status--success"
                  : m.status === "doing"
                    ? "badge-tag-status--warning"
                    : "badge-tag-status--danger"
              }`}
            >
              {getMasterStatusText(m.status)}
            </span>
          ),
          csvValue: (m) => getMasterStatusText(m.status),
        },
        {
          key: "defenseDate",
          header: t.masterGuide.colDefenseDate,
          render: (m) => trData(m.defenseDate, currentLang),
          csvValue: (m) => trData(m.defenseDate, currentLang),
        },
        {
          key: "supervisor",
          header: t.masterGuide.colSupervisor,
          render: (m) => trData(m.supervisor, currentLang),
          csvValue: (m) => trData(m.supervisor, currentLang),
        },
      ]}
      detailTitle={(m) => `${m.studentName} - ${t.masterGuide.detailSuffix}`}
      detailFields={[
        { label: t.masterGuide.colStudent, value: (m) => m.studentName },
        {
          label: t.masterGuide.colThesis,
          value: (m) => trData(m.thesisName, currentLang),
        },
        { label: t.masterGuide.colCohort, value: (m) => m.classCohort },
        {
          label: t.masterGuide.colDegreeProgram,
          value: (m) =>
            `${trData(m.degree, currentLang)} - ${trData(m.program, currentLang)}`,
        },
        {
          label: t.masterGuide.colStatus,
          value: (m) => getMasterStatusText(m.status),
          highlight: true,
        },
        {
          label: t.masterGuide.colDefenseDate,
          value: (m) => trData(m.defenseDate, currentLang),
        },
        {
          label: t.masterGuide.colSupervisor,
          value: (m) => trData(m.supervisor, currentLang),
        },
        {
          label: t.masterGuide.colNotes,
          value: (m) => trData(m.notes, currentLang),
        },
      ]}
      onAddNew={() =>
        setCrudModal({
          title: `${t.crud.addTitlePrefix} ${t.masterGuide.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.masterGuide[0] },
            { id: "t2", label: t.modalTabs.masterGuide[1] },
            { id: "t3", label: t.modalTabs.masterGuide[2] },
          ],
          showUpload: true,
          editingStt: null,
          initialValues: {
            degree: "Thạc sĩ",
            status: "doing",
            language: "Tiếng Anh",
            ...(user.role === "teacher" ? { supervisor: user.fullName } : {}),
          },
          fields: [
            { name: "studentCode", label: t.masterGuide.colStudentCode, tab: "t1", placeholder: "HV23001" },
            { name: "studentName", label: t.masterGuide.colStudent, tab: "t1", required: true },
            { name: "degree", label: t.masterGuide.colDegree, tab: "t1" },
            { name: "program", label: t.masterGuide.colProgram, tab: "t1", required: true },
            { name: "classCohort", label: t.masterGuide.colCohort, tab: "t1", required: true, placeholder: "MEE / K2024" },
            { name: "thesisName", label: t.masterGuide.colThesis, tab: "t2", required: true },
            { name: "supervisor", label: t.masterGuide.colSupervisor, tab: "t2", required: true },
            { name: "coSupervisor", label: t.masterGuide.colCoSupervisor, tab: "t2" },
            {
              name: "language",
              label: t.masterGuide.colLanguage,
              tab: "t2",
              type: "select",
              options: [
                { value: "Tiếng Anh", label: trData("Tiếng Anh", currentLang) },
                { value: "Tiếng Nhật", label: trData("Tiếng Nhật", currentLang) },
                { value: "Tiếng Việt", label: trData("Tiếng Việt", currentLang) },
              ],
            },
            { name: "startDate", label: t.masterGuide.colStartDate, tab: "t3", type: "date", placeholder: "10/02/2025" },
            { name: "defenseDate", label: t.masterGuide.colDefenseDate, tab: "t3", type: "date", placeholder: "20/12/2025" },
            {
              name: "status",
              label: t.masterGuide.colStatus,
              tab: "t3",
              type: "select",
              options: [
                { value: "doing", label: t.statuses.doing },
                { value: "pending_defense", label: t.statuses.pending_defense },
                { value: "defended", label: t.statuses.defended },
              ],
            },
            { name: "notes", label: t.masterGuide.colNotes, tab: "t3", type: "textarea" },
          ],
          onSave: (vals, stt) => {
            const status = vals.status as MasterThesisRecord["status"];
            const payload = {
              ...vals,
              degree: vals.degree || "Thạc sĩ",
              language: vals.language || "Tiếng Anh",
              startDate: vals.startDate || "01/09/2025",
              coSupervisor: vals.coSupervisor || "Chưa có đồng hướng dẫn",
              status,
              statusText: getMasterStatusText(status),
            } as Omit<MasterThesisRecord, "stt">;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedMaster((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            } else {
              const created = crud.addItem(payload);
              setSelectedMaster(created);
              showToast(t.crud.addedSuccess);
            }
          },
        })
      }
      onEdit={(m) =>
        setCrudModal({
          title: `${t.crud.editTitlePrefix} ${t.masterGuide.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.masterGuide[0] },
            { id: "t2", label: t.modalTabs.masterGuide[1] },
            { id: "t3", label: t.modalTabs.masterGuide[2] },
          ],
          showUpload: true,
          editingStt: m.stt,
          initialValues: m,
          fields: [
            { name: "studentName", label: t.masterGuide.colStudent, tab: "t1", required: true },
            { name: "classCohort", label: t.masterGuide.colCohort, tab: "t1", required: true },
            { name: "program", label: t.masterGuide.colProgram, tab: "t1", required: true },
            { name: "thesisName", label: t.masterGuide.colThesis, tab: "t2", required: true },
            { name: "supervisor", label: t.masterGuide.colSupervisor, tab: "t2", required: true },
            { name: "coSupervisor", label: t.masterGuide.colCoSupervisor, tab: "t2" },
            { name: "defenseDate", label: t.masterGuide.colDefenseDate, tab: "t3", type: "date" },
            {
              name: "status",
              label: t.masterGuide.colStatus,
              tab: "t3",
              type: "select",
              options: [
                { value: "doing", label: t.statuses.doing },
                { value: "pending_defense", label: t.statuses.pending_defense },
                { value: "defended", label: t.statuses.defended },
              ],
            },
            { name: "notes", label: t.masterGuide.colNotes, tab: "t3", type: "textarea" },
          ],
          onSave: (vals, stt) => {
            const status = vals.status as MasterThesisRecord["status"];
            const payload = {
              ...vals,
              status,
              statusText: getMasterStatusText(status),
            } as Partial<MasterThesisRecord>;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedMaster((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            }
          },
        })
      }
      onDelete={(m) =>
        setDeleteConfirm({
          itemLabel: `${m.studentName} - ${trData(m.thesisName, currentLang)}`,
          onConfirm: () => {
            crud.deleteItem(m.stt);
            if (selectedMaster?.stt === m.stt) setSelectedMaster(null);
            setDeleteConfirm(null);
            showToast(t.crud.deletedSuccess);
          },
        })
      }
      showApproval
      canApprove={user.role === "admin"}
      onApprove={(m) =>
        approveRecord(m, crud, setSelectedMaster, m.thesisName, "master-guide")
      }
      onRequestSupplement={(m) =>
        openSupplementRequest(
          m,
          crud,
          setSelectedMaster,
          m.thesisName,
          "master-guide",
        )
      }
      csvFileName={t.masterGuide.listTitle}
      lang={currentLang}
      t={t}
    />
  );
}

export function BachelorGuidePage({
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
}: SharedPageProps & { crud: CrudHandle<BachelorThesisRecord> }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedBachelor, setSelectedBachelor] =
    useState<BachelorThesisRecord | null>(null);

  const getBachelorStatusText = (status: BachelorThesisRecord["status"]) =>
    status === "doing" ? t.statuses.doing : t.statuses.defended;

  const isOwnBachelor = (b: BachelorThesisRecord) =>
    recordInvolvesUser(user, [b.studentName]);

  const isSupervisedBachelor = (b: BachelorThesisRecord) =>
    recordInvolvesUser(user, [b.supervisor]);

  const canEditBachelor = (b: BachelorThesisRecord) =>
    canEditOwnedRecord(
      user.role,
      user.role === "student" ? isOwnBachelor(b) : isSupervisedBachelor(b),
      b.approvalStatus,
    );

  const visibleBachelorTheses = useMemo<BachelorThesisRecord[]>(() => {
    if (user.role === "admin") return crud.items;
    if (user.role === "student") {
      return crud.items.filter((b) => isOwnBachelor(b));
    }
    if (user.role === "teacher") {
      return crud.items.filter((b) => isSupervisedBachelor(b));
    }
    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [crud.items, user]);

  return (
    <TableList<BachelorThesisRecord>
      breadcrumbLabel={t.nav.bachelorGuide}
      title={t.bachelorGuide.listTitle}
      data={visibleBachelorTheses}
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder={t.bachelorGuide.searchPlaceholder}
      searchPredicate={(b, q) =>
        b.studentName.toLowerCase().includes(q) ||
        b.capstoneName.toLowerCase().includes(q) ||
        trData(b.capstoneName, currentLang).toLowerCase().includes(q) ||
        b.supervisor.toLowerCase().includes(q)
      }
      filter={{
        value: statusFilter,
        onChange: setStatusFilter,
        options: [
          { value: "all", label: `${t.bachelorGuide.colStatus}: ${t.crud.all}` },
          { value: "doing", label: t.statuses.doing },
          { value: "defended", label: t.statuses.defended },
        ],
        predicate: (b, f) => b.status === f,
      }}
      canCreate={perm("bachelor-guide").create}
      canEdit={canEditBachelor}
      canDelete={perm("bachelor-guide").delete}
      selectedItem={selectedBachelor}
      onSelectItem={setSelectedBachelor}
      columns={[
        {
          key: "stt",
          header: t.crud.stt,
          className: "table-col-stt",
          render: (b) => b.stt,
        },
        {
          key: "studentName",
          header: t.bachelorGuide.colStudent,
          render: (b, sel) => (
            <strong style={{ color: sel ? "#BE123C" : "inherit" }}>
              {b.studentName}
            </strong>
          ),
        },
        {
          key: "capstoneName",
          header: t.bachelorGuide.colCapstone,
          render: (b) => trData(b.capstoneName, currentLang),
          csvValue: (b) => trData(b.capstoneName, currentLang),
        },
        {
          key: "status",
          header: t.bachelorGuide.colStatus,
          render: (b) => (
            <span
              className={`badge-tag-status ${
                b.status === "defended"
                  ? "badge-tag-status--success"
                  : "badge-tag-status--warning"
              }`}
            >
              {getBachelorStatusText(b.status)}
            </span>
          ),
          csvValue: (b) => getBachelorStatusText(b.status),
        },
        {
          key: "classCohort",
          header: t.bachelorGuide.colCohort,
          render: (b) => b.classCohort,
        },
        {
          key: "assignDate",
          header: t.bachelorGuide.colAssignDate,
          render: (b) => b.assignDate,
        },
        {
          key: "supervisor",
          header: t.bachelorGuide.colSupervisor,
          render: (b) => trData(b.supervisor, currentLang),
          csvValue: (b) => trData(b.supervisor, currentLang),
        },
      ]}
      detailTitle={(b) => `${b.studentName} - ${t.bachelorGuide.detailSuffix}`}
      detailFields={[
        { label: t.bachelorGuide.colStudent, value: (b) => b.studentName },
        {
          label: t.bachelorGuide.colCapstone,
          value: (b) => trData(b.capstoneName, currentLang),
        },
        {
          label: t.bachelorGuide.colProgress,
          value: (b) => `${b.progressPercent}%`,
          highlight: true,
        },
        { label: t.bachelorGuide.colAssignDate, value: (b) => b.assignDate },
        {
          label: t.bachelorGuide.colExpectedEnd,
          value: (b) => b.expectedEndDate,
        },
        {
          label: t.bachelorGuide.colSupervisor,
          value: (b) => trData(b.supervisor, currentLang),
        },
        {
          label: t.bachelorGuide.colNotes,
          value: (b) => trData(b.notes, currentLang),
        },
      ]}
      onAddNew={() =>
        setCrudModal({
          title: `${t.crud.addTitlePrefix} ${t.bachelorGuide.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.bachelorGuide[0] },
            { id: "t2", label: t.modalTabs.bachelorGuide[1] },
            { id: "t3", label: t.modalTabs.bachelorGuide[2] },
          ],
          showUpload: true,
          editingStt: null,
          initialValues: {
            status: "doing",
            progressPercent: 25,
            language: "Tiếng Việt",
            ...(user.role === "teacher" ? { supervisor: user.fullName } : {}),
          },
          fields: [
            { name: "studentCode", label: t.bachelorGuide.colStudentCode, tab: "t1", placeholder: "21020001" },
            { name: "studentName", label: t.bachelorGuide.colStudent, tab: "t1", required: true },
            { name: "program", label: t.bachelorGuide.colProgram, tab: "t1", required: true },
            { name: "className", label: t.bachelorGuide.colClassName, tab: "t1", placeholder: "BJS" },
            { name: "classCohort", label: t.bachelorGuide.colCohortOnly, tab: "t1", required: true, placeholder: "BJS / K2022" },
            { name: "capstoneName", label: t.bachelorGuide.colCapstone, tab: "t2", required: true },
            { name: "supervisor", label: t.bachelorGuide.colSupervisor, tab: "t2", required: true },
            { name: "progressPercent", label: t.bachelorGuide.colProgress, tab: "t2", type: "number" },
            {
              name: "status",
              label: t.bachelorGuide.colStatus,
              tab: "t2",
              type: "select",
              options: [
                { value: "doing", label: t.statuses.doing },
                { value: "defended", label: t.statuses.defended },
              ],
            },
            { name: "assignDate", label: t.bachelorGuide.colAssignDate, tab: "t3", type: "date", placeholder: "05/09/2025" },
            { name: "expectedEndDate", label: t.bachelorGuide.colExpectedEnd, tab: "t3", type: "date", placeholder: "20/01/2026" },
            { name: "notes", label: t.bachelorGuide.colNotes, tab: "t3", type: "textarea" },
          ],
          onSave: (vals, stt) => {
            const status = vals.status as BachelorThesisRecord["status"];
            const payload = {
              ...vals,
              supervisorDate: vals.assignDate || "05/09/2025",
              language: vals.language || "Tiếng Việt",
              status,
              statusText: getBachelorStatusText(status),
            } as Omit<BachelorThesisRecord, "stt">;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedBachelor((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            } else {
              const created = crud.addItem(payload);
              setSelectedBachelor(created);
              showToast(t.crud.addedSuccess);
            }
          },
        })
      }
      onEdit={(b) =>
        setCrudModal({
          title: `${t.crud.editTitlePrefix} ${t.bachelorGuide.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.bachelorGuide[0] },
            { id: "t2", label: t.modalTabs.bachelorGuide[1] },
            { id: "t3", label: t.modalTabs.bachelorGuide[2] },
          ],
          showUpload: true,
          editingStt: b.stt,
          initialValues: b,
          fields: [
            { name: "studentName", label: t.bachelorGuide.colStudent, tab: "t1", required: true },
            { name: "classCohort", label: t.bachelorGuide.colCohort, tab: "t1", required: true },
            { name: "program", label: t.bachelorGuide.colProgram, tab: "t1", required: true },
            { name: "capstoneName", label: t.bachelorGuide.colCapstone, tab: "t2", required: true },
            { name: "supervisor", label: t.bachelorGuide.colSupervisor, tab: "t2", required: true },
            { name: "progressPercent", label: t.bachelorGuide.colProgress, tab: "t2", type: "number" },
            { name: "assignDate", label: t.bachelorGuide.colAssignDate, tab: "t3", type: "date" },
            { name: "expectedEndDate", label: t.bachelorGuide.colExpectedEnd, tab: "t3", type: "date" },
            {
              name: "status",
              label: t.bachelorGuide.colStatus,
              tab: "t3",
              type: "select",
              options: [
                { value: "doing", label: t.statuses.doing },
                { value: "defended", label: t.statuses.defended },
              ],
            },
            { name: "notes", label: t.bachelorGuide.colNotes, tab: "t3", type: "textarea" },
          ],
          onSave: (vals, stt) => {
            const status = vals.status as BachelorThesisRecord["status"];
            const payload = {
              ...vals,
              status,
              statusText: getBachelorStatusText(status),
            } as Partial<BachelorThesisRecord>;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedBachelor((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            }
          },
        })
      }
      onDelete={(b) =>
        setDeleteConfirm({
          itemLabel: `${b.studentName} - ${trData(b.capstoneName, currentLang)}`,
          onConfirm: () => {
            crud.deleteItem(b.stt);
            if (selectedBachelor?.stt === b.stt) setSelectedBachelor(null);
            setDeleteConfirm(null);
            showToast(t.crud.deletedSuccess);
          },
        })
      }
      showApproval
      canApprove={user.role === "admin"}
      onApprove={(b) =>
        approveRecord(b, crud, setSelectedBachelor, b.capstoneName, "bachelor-guide")
      }
      onRequestSupplement={(b) =>
        openSupplementRequest(
          b,
          crud,
          setSelectedBachelor,
          b.capstoneName,
          "bachelor-guide",
        )
      }
      csvFileName={t.bachelorGuide.listTitle}
      lang={currentLang}
      t={t}
    />
  );
}

export function PhdPage({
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
}: SharedPageProps & { crud: CrudHandle<PhdCandidateRecord> }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedPhd, setSelectedPhd] = useState<PhdCandidateRecord | null>(
    null,
  );

  const getPhdStatusText = (status: PhdCandidateRecord["status"]) =>
    status === "doing" ? t.statuses.researching : t.statuses.pending_defense;

  const isSupervisedPhd = (p: PhdCandidateRecord) =>
    recordInvolvesUser(user, [p.supervisor]);

  const canEditPhd = (p: PhdCandidateRecord) =>
    canEditOwnedRecord(user.role, isSupervisedPhd(p), p.approvalStatus);

  const visiblePhdCandidates = useMemo<PhdCandidateRecord[]>(() => {
    if (user.role === "admin") return crud.items;
    if (user.role === "teacher") {
      return crud.items.filter((p) => isSupervisedPhd(p));
    }
    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [crud.items, user]);

  return (
    <TableList<PhdCandidateRecord>
      breadcrumbLabel={t.nav.phd}
      title={t.phd.listTitle}
      data={visiblePhdCandidates}
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder={t.phd.searchPlaceholder}
      searchPredicate={(p, q) =>
        p.candidateName.toLowerCase().includes(q) ||
        p.thesis.toLowerCase().includes(q) ||
        trData(p.thesis, currentLang).toLowerCase().includes(q) ||
        p.supervisor.toLowerCase().includes(q)
      }
      filter={{
        value: statusFilter,
        onChange: setStatusFilter,
        options: [
          { value: "all", label: `${t.phd.colStatus}: ${t.crud.all}` },
          { value: "doing", label: t.statuses.researching },
          { value: "pending_defense", label: t.statuses.pending_defense },
        ],
        predicate: (p, f) => p.status === f,
      }}
      canCreate={perm("phd").create}
      canEdit={canEditPhd}
      canDelete={perm("phd").delete}
      selectedItem={selectedPhd}
      onSelectItem={setSelectedPhd}
      columns={[
        {
          key: "stt",
          header: t.crud.stt,
          className: "table-col-stt",
          render: (p) => p.stt,
        },
        {
          key: "candidateName",
          header: t.phd.colCandidate,
          render: (p, sel) => (
            <strong style={{ color: sel ? "#BE123C" : "inherit" }}>
              {p.candidateName}
            </strong>
          ),
        },
        {
          key: "thesis",
          header: t.phd.colThesis,
          render: (p) => trData(p.thesis, currentLang),
          csvValue: (p) => trData(p.thesis, currentLang),
        },
        { key: "cohort", header: t.phd.colCohort, render: (p) => p.cohort },
        {
          key: "status",
          header: t.phd.colStatus,
          render: (p) => (
            <span
              className={`badge-tag-status ${
                p.status === "doing"
                  ? "badge-tag-status--warning"
                  : "badge-tag-status--danger"
              }`}
            >
              {getPhdStatusText(p.status)}
            </span>
          ),
          csvValue: (p) => getPhdStatusText(p.status),
        },
        {
          key: "unit",
          header: t.phd.colUnit,
          render: (p) => trData(p.unit, currentLang),
          csvValue: (p) => trData(p.unit, currentLang),
        },
        {
          key: "supervisor",
          header: t.phd.colSupervisor,
          render: (p) => trData(p.supervisor, currentLang),
          csvValue: (p) => trData(p.supervisor, currentLang),
        },
      ]}
      detailTitle={(p) => `${p.candidateName} - ${t.phd.detailSuffix}`}
      detailFields={[
        { label: t.phd.colCandidate, value: (p) => p.candidateName },
        {
          label: t.phd.colThesis,
          value: (p) => trData(p.thesis, currentLang),
        },
        { label: t.phd.colCohort, value: (p) => p.cohort },
        {
          label: t.phd.colInstitution,
          value: (p) => trData(p.institution, currentLang),
        },
        {
          label: t.phd.colSupervisor,
          value: (p) => trData(p.supervisor, currentLang),
        },
        {
          label: t.phd.colNotes,
          value: (p) => trData(p.notes, currentLang),
        },
      ]}
      onAddNew={() =>
        setCrudModal({
          title: `${t.crud.addTitlePrefix} ${t.phd.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.phd[0] },
            { id: "t2", label: t.modalTabs.phd[1] },
            { id: "t3", label: t.modalTabs.phd[2] },
          ],
          showUpload: true,
          editingStt: null,
          initialValues: {
            status: "doing",
            degree: "Tiến sĩ",
            institution: "Trường Đại học Việt Nhật",
            ...(user.role === "teacher" ? { supervisor: user.fullName } : {}),
          },
          fields: [
            { name: "candidateName", label: t.phd.colCandidate, tab: "t1", required: true },
            { name: "cohort", label: t.phd.colCohort, tab: "t1", required: true, placeholder: "2024 - 2027" },
            { name: "unit", label: t.phd.colUnit, tab: "t1", required: true },
            { name: "thesis", label: t.phd.colThesis, tab: "t2", required: true },
            { name: "institution", label: t.phd.colInstitution, tab: "t2" },
            { name: "supervisor", label: t.phd.colSupervisor, tab: "t2", required: true },
            {
              name: "status",
              label: t.phd.colStatus,
              tab: "t3",
              type: "select",
              options: [
                { value: "doing", label: t.statuses.researching },
                { value: "pending_defense", label: t.statuses.pending_defense },
              ],
            },
            { name: "notes", label: t.phd.colNotes, tab: "t3", type: "textarea" },
          ],
          onSave: (vals, stt) => {
            const status = vals.status as PhdCandidateRecord["status"];
            const payload = {
              ...vals,
              degree: "Tiến sĩ",
              status,
              statusText: getPhdStatusText(status),
            } as Omit<PhdCandidateRecord, "stt">;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedPhd((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            } else {
              const created = crud.addItem(payload);
              setSelectedPhd(created);
              showToast(t.crud.addedSuccess);
            }
          },
        })
      }
      onEdit={(p) =>
        setCrudModal({
          title: `${t.crud.editTitlePrefix} ${t.phd.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.phd[0] },
            { id: "t2", label: t.modalTabs.phd[1] },
            { id: "t3", label: t.modalTabs.phd[2] },
          ],
          showUpload: true,
          editingStt: p.stt,
          initialValues: p,
          fields: [
            { name: "candidateName", label: t.phd.colCandidate, tab: "t1", required: true },
            { name: "cohort", label: t.phd.colCohort, tab: "t1", required: true },
            { name: "unit", label: t.phd.colUnit, tab: "t1", required: true },
            { name: "thesis", label: t.phd.colThesis, tab: "t2", required: true },
            { name: "institution", label: t.phd.colInstitution, tab: "t2" },
            { name: "supervisor", label: t.phd.colSupervisor, tab: "t2", required: true },
            {
              name: "status",
              label: t.phd.colStatus,
              tab: "t3",
              type: "select",
              options: [
                { value: "doing", label: t.statuses.researching },
                { value: "pending_defense", label: t.statuses.pending_defense },
              ],
            },
            { name: "notes", label: t.phd.colNotes, tab: "t3", type: "textarea" },
          ],
          onSave: (vals, stt) => {
            const status = vals.status as PhdCandidateRecord["status"];
            const payload = {
              ...vals,
              status,
              statusText: getPhdStatusText(status),
            } as Partial<PhdCandidateRecord>;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedPhd((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            }
          },
        })
      }
      onDelete={(p) =>
        setDeleteConfirm({
          itemLabel: p.candidateName,
          onConfirm: () => {
            crud.deleteItem(p.stt);
            if (selectedPhd?.stt === p.stt) setSelectedPhd(null);
            setDeleteConfirm(null);
            showToast(t.crud.deletedSuccess);
          },
        })
      }
      showApproval
      canApprove={user.role === "admin"}
      onApprove={(p) => approveRecord(p, crud, setSelectedPhd, p.thesis, "phd")}
      onRequestSupplement={(p) =>
        openSupplementRequest(p, crud, setSelectedPhd, p.thesis, "phd")
      }
      csvFileName={t.phd.listTitle}
      lang={currentLang}
      t={t}
    />
  );
}

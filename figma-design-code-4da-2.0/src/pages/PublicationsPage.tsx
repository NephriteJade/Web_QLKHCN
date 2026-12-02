import { useMemo, useState } from "react";
import { TableList } from "@src/components/common/TableList";
import type { CrudHandle, SharedPageProps } from "@src/types";
import type { PublicationRecord } from "@src/types";
import { trData } from "@src/utils/i18n";
import {
  canEditOwnedRecord,
  recordInvolvesUser,
} from "@src/utils/permissions";

interface PublicationsPageProps extends SharedPageProps {
  crud: CrudHandle<PublicationRecord>;
}

export function PublicationsPage({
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
}: PublicationsPageProps) {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedPub, setSelectedPub] = useState<PublicationRecord | null>(null);

  const isOwnPublication = (p: PublicationRecord) =>
    recordInvolvesUser(user, [p.authors]);

  const canEditPublication = (p: PublicationRecord) =>
    canEditOwnedRecord(user.role, isOwnPublication(p), p.approvalStatus);

  const visiblePublications = useMemo<PublicationRecord[]>(() => {
    if (user.role === "admin") return crud.items;
    if (user.role === "teacher") {
      return crud.items.filter((p) => isOwnPublication(p));
    }
    return [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [crud.items, user]);

  return (
    <TableList<PublicationRecord>
      breadcrumbLabel={t.nav.publications}
      title={t.publications.listTitle}
      data={visiblePublications}
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder={t.publications.searchPlaceholder}
      searchPredicate={(p, q) =>
        p.title.toLowerCase().includes(q) ||
        trData(p.title, currentLang).toLowerCase().includes(q) ||
        p.authors.toLowerCase().includes(q) ||
        p.issn.toLowerCase().includes(q)
      }
      filter={{
        value: typeFilter,
        onChange: setTypeFilter,
        options: [
          { value: "all", label: t.publications.allJournalTypes },
          {
            value: "Tạp chí quốc tế",
            label: trData("Tạp chí quốc tế", currentLang),
          },
          {
            value: "Hội thảo quốc tế",
            label: trData("Hội thảo quốc tế", currentLang),
          },
        ],
        predicate: (p, f) => p.journalType === f,
      }}
      canCreate={
        user.role !== "student" && perm("publications").create
      }
      canEdit={canEditPublication}
      canDelete={user.role === "admin" && perm("publications").delete}
      selectedItem={selectedPub}
      onSelectItem={setSelectedPub}
      columns={[
        {
          key: "stt",
          header: t.crud.stt,
          className: "table-col-stt",
          render: (p) => p.stt,
        },
        {
          key: "title",
          header: t.publications.colTitle,
          render: (p, sel) => (
            <strong style={{ color: sel ? "#BE123C" : "inherit" }}>
              {trData(p.title, currentLang)}
            </strong>
          ),
          csvValue: (p) => trData(p.title, currentLang),
        },
        {
          key: "authorsCount",
          header: t.publications.colAuthorsCount,
          render: (p) => String(p.authorsCount).padStart(2, "0"),
        },
        {
          key: "journalType",
          header: t.publications.colJournalType,
          render: (p) => trData(p.journalType, currentLang),
          csvValue: (p) => trData(p.journalType, currentLang),
        },
        {
          key: "publishDate",
          header: t.publications.colPublishDate,
          render: (p) => p.publishDate,
        },
        {
          key: "semesterYear",
          header: t.publications.colSemester,
          render: (p) => trData(p.semesterYear, currentLang),
          csvValue: (p) => trData(p.semesterYear, currentLang),
        },
        {
          key: "evidenceCode",
          header: t.publications.colEvidence,
          render: (p) => (
            <span
              className={`badge-tag-status ${
                p.evidenceCode === "updated"
                  ? "badge-tag-status--success"
                  : "badge-tag-status--danger"
              }`}
            >
              {p.evidenceCode === "updated"
                ? t.statuses.updated
                : t.statuses.need_supplement}
            </span>
          ),
          csvValue: (p) =>
            p.evidenceCode === "updated"
              ? t.statuses.updated
              : t.statuses.need_supplement,
        },
      ]}
      detailTitle={(p) => trData(p.title, currentLang)}
      detailFields={[
        { label: t.crud.stt, value: (p) => p.stt },
        { label: t.publications.colAuthorsCount, value: (p) => p.authorsCount },
        {
          label: t.publications.colJournalType,
          value: (p) => trData(p.journalType, currentLang),
        },
        { label: t.publications.colJournalName, value: (p) => p.journalName },
        { label: t.publications.colPublishDate, value: (p) => p.publishDate },
        {
          label: t.publications.colSemester,
          value: (p) => trData(p.semesterYear, currentLang),
        },
        {
          label: t.publications.colProofFile,
          value: (p) => trData(p.proofFile, currentLang),
          highlight: true,
        },
        { label: t.publications.colIssn, value: (p) => p.issn },
        {
          label: t.publications.colVolPage,
          value: (p) => trData(p.volumeIssuePage, currentLang),
        },
        {
          label: t.publications.colBudget,
          value: (p) => trData(p.budget, currentLang),
        },
        {
          label: t.publications.colLanguage,
          value: (p) => trData(p.language, currentLang),
        },
        {
          label: t.publications.colTopic,
          value: (p) => trData(p.topic, currentLang),
        },
        {
          label: t.publications.colGroup,
          value: (p) => trData(p.researchGroup, currentLang),
        },
        { label: t.publications.colAuthors, value: (p) => p.authors },
      ]}
      onAddNew={() =>
        setCrudModal({
          title: `${t.crud.addTitlePrefix} ${t.publications.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.publications[0] },
            { id: "t2", label: t.modalTabs.publications[1] },
            { id: "t3", label: t.modalTabs.publications[2] },
          ],
          showUpload: true,
          editingStt: null,
          initialValues: {
            journalType: "Tạp chí quốc tế",
            evidenceCode: "updated",
            authorsCount: 1,
            language: "Tiếng Anh",
            semesterYear: "Học kỳ 1 / 2025-2026",
            ...(user.role === "teacher" ? { authors: user.fullName } : {}),
          },
          fields: [
            { name: "title", label: t.publications.colTitle, tab: "t1", required: true },
            { name: "authors", label: t.publications.colAuthors, tab: "t1", required: true },
            {
              name: "authorsCount",
              label: t.publications.colAuthorsCount,
              tab: "t1",
              type: "number",
              required: true,
            },
            { name: "topic", label: t.publications.colTopic, tab: "t1" },
            {
              name: "journalType",
              label: t.publications.colJournalType,
              tab: "t1",
              type: "select",
              options: [
                { value: "Tạp chí quốc tế", label: trData("Tạp chí quốc tế", currentLang) },
                { value: "Hội thảo quốc tế", label: trData("Hội thảo quốc tế", currentLang) },
              ],
            },
            { name: "journalName", label: t.publications.colJournalName, tab: "t2", required: true },
            { name: "issn", label: t.publications.colIssn, tab: "t2", placeholder: "1234-5678" },
            { name: "volumeIssuePage", label: t.publications.colVolPage, tab: "t2" },
            { name: "pages", label: t.publications.colPages, tab: "t2", placeholder: "145-158" },
            { name: "link", label: t.publications.colLink, tab: "t2", placeholder: "https://doi.org/..." },
            {
              name: "publishDate",
              label: t.publications.colPublishDate,
              tab: "t3",
              type: "date",
              required: true,
              placeholder: "15/09/2025",
            },
            { name: "semesterYear", label: t.publications.colSemester, tab: "t3" },
            { name: "budget", label: t.publications.colBudget, tab: "t3", placeholder: "25.000.000 VNĐ" },
            {
              name: "evidenceCode",
              label: t.publications.colEvidence,
              tab: "t3",
              type: "select",
              options: [
                { value: "updated", label: t.statuses.updated },
                { value: "need_supplement", label: t.statuses.need_supplement },
              ],
            },
            { name: "notes", label: t.crud.notes, tab: "t3", type: "textarea" },
          ],
          onSave: (vals, stt) => {
            const code = vals.evidenceCode as PublicationRecord["evidenceCode"];
            const payload = {
              ...vals,
              category: vals.category || "KHCN",
              link: vals.link || "https://vju.ac.vn",
              language: vals.language || "Tiếng Anh",
              evidenceCode: code,
              evidenceCodeText:
                code === "updated"
                  ? t.statuses.updated
                  : t.statuses.need_supplement,
            } as Omit<PublicationRecord, "stt">;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedPub((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            } else {
              const created = crud.addItem(payload);
              setSelectedPub(created);
              showToast(t.crud.addedSuccess);
            }
          },
        })
      }
      onEdit={(p) =>
        setCrudModal({
          title: `${t.crud.editTitlePrefix} ${t.publications.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.publications[0] },
            { id: "t2", label: t.modalTabs.publications[1] },
            { id: "t3", label: t.modalTabs.publications[2] },
          ],
          showUpload: true,
          editingStt: p.stt,
          initialValues: p,
          fields: [
            { name: "title", label: t.publications.colTitle, tab: "t1", required: true },
            { name: "authors", label: t.publications.colAuthors, tab: "t1", required: true },
            {
              name: "authorsCount",
              label: t.publications.colAuthorsCount,
              tab: "t1",
              type: "number",
              required: true,
            },
            { name: "topic", label: t.publications.colTopic, tab: "t1" },
            {
              name: "journalType",
              label: t.publications.colJournalType,
              tab: "t2",
              type: "select",
              options: [
                { value: "Tạp chí quốc tế", label: trData("Tạp chí quốc tế", currentLang) },
                { value: "Hội thảo quốc tế", label: trData("Hội thảo quốc tế", currentLang) },
              ],
            },
            { name: "journalName", label: t.publications.colJournalName, tab: "t2", required: true },
            { name: "issn", label: t.publications.colIssn, tab: "t2" },
            { name: "volumeIssuePage", label: t.publications.colVolPage, tab: "t2" },
            {
              name: "publishDate",
              label: t.publications.colPublishDate,
              tab: "t2",
              type: "date",
              required: true,
            },
            { name: "semesterYear", label: t.publications.colSemester, tab: "t3" },
            { name: "budget", label: t.publications.colBudget, tab: "t3" },
            { name: "researchGroup", label: t.publications.colGroup, tab: "t3" },
            {
              name: "evidenceCode",
              label: t.publications.colEvidence,
              tab: "t3",
              type: "select",
              options: [
                { value: "updated", label: t.statuses.updated },
                { value: "need_supplement", label: t.statuses.need_supplement },
              ],
            },
            { name: "proofFile", label: t.publications.colProofFile, tab: "t3" },
          ],
          onSave: (vals, stt) => {
            const code = vals.evidenceCode as PublicationRecord["evidenceCode"];
            const payload = {
              ...vals,
              evidenceCode: code,
              evidenceCodeText:
                code === "updated"
                  ? t.statuses.updated
                  : t.statuses.need_supplement,
            } as Partial<PublicationRecord>;
            if (stt) {
              crud.updateItem(stt, payload);
              setSelectedPub((prev) =>
                prev?.stt === stt ? { ...prev, ...payload } : prev,
              );
              showToast(t.crud.updatedSuccess);
            }
          },
        })
      }
      onDelete={(p) =>
        setDeleteConfirm({
          itemLabel: trData(p.title, currentLang),
          onConfirm: () => {
            crud.deleteItem(p.stt);
            if (selectedPub?.stt === p.stt) setSelectedPub(null);
            setDeleteConfirm(null);
            showToast(t.crud.deletedSuccess);
          },
        })
      }
      showApproval
      canApprove={user.role === "admin"}
      onApprove={(p) =>
        approveRecord(p, crud, setSelectedPub, p.title, "publications")
      }
      onRequestSupplement={(p) =>
        openSupplementRequest(p, crud, setSelectedPub, p.title, "publications")
      }
      csvFileName={t.publications.listTitle}
      lang={currentLang}
      t={t}
    />
  );
}

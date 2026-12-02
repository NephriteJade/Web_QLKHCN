import { useState } from "react";
import { TableList } from "@src/components/common/TableList";
import type { CrudHandle, SharedPageProps } from "@src/types";
import type { CertificateRecord, FacultyProfileRecord } from "@src/types";
import { trData } from "@src/utils/i18n";

export function LecturerInfoPage({
  user,
  currentLang,
  t,
  perm,
  setCrudModal,
  setDeleteConfirm,
  showToast,
  crud,
}: SharedPageProps & { crud: CrudHandle<FacultyProfileRecord> }) {
  const [search, setSearch] = useState("");
  const [titleFilter, setTitleFilter] = useState("all");
  const [selectedFaculty, setSelectedFaculty] =
    useState<FacultyProfileRecord | null>(null);

  return (
    <TableList<FacultyProfileRecord>
      breadcrumbLabel={t.nav.lecturerInfo}
      title={t.lecturerInfo.listTitle}
      data={crud.items}
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder={t.lecturerInfo.searchPlaceholder}
      searchPredicate={(f, q) =>
        f.fullName.toLowerCase().includes(q) ||
        f.title.toLowerCase().includes(q) ||
        f.englishCert.toLowerCase().includes(q)
      }
      filter={{
        value: titleFilter,
        onChange: setTitleFilter,
        options: [
          { value: "all", label: `${t.lecturerInfo.colTitle}: ${t.crud.all}` },
          { value: "Phó giáo sư", label: trData("Phó giáo sư", currentLang) },
          { value: "Tiến sĩ", label: trData("Tiến sĩ", currentLang) },
        ],
        predicate: (f, val) => f.title === val,
      }}
      canCreate={user.role === "admin" && perm("lecturer-info").create}
      canEdit={user.role === "admin" && perm("lecturer-info").edit}
      canDelete={user.role === "admin" && perm("lecturer-info").delete}
      selectedItem={selectedFaculty}
      onSelectItem={setSelectedFaculty}
      columns={[
        {
          key: "stt",
          header: t.crud.stt,
          className: "table-col-stt",
          render: (f) => f.stt,
        },
        {
          key: "fullName",
          header: t.lecturerInfo.colName,
          render: (f, sel) => (
            <strong style={{ color: sel ? "#BE123C" : "inherit" }}>
              {trData(f.fullName, currentLang)}
            </strong>
          ),
        },
        {
          key: "englishCert",
          header: t.lecturerInfo.colEnglishCert,
          render: (f) => trData(f.englishCert, currentLang),
        },
        {
          key: "itCert",
          header: t.lecturerInfo.colItCert,
          render: (f) => trData(f.itCert, currentLang),
        },
        {
          key: "leadBooks",
          header: t.lecturerInfo.colLeadBooks,
          render: (f) => f.leadBooks,
        },
        {
          key: "coBooks",
          header: t.lecturerInfo.colCoBooks,
          render: (f) => f.coBooks,
        },
      ]}
      detailTitle={(f) =>
        `${trData(f.fullName, currentLang)} - ${t.lecturerInfo.detailSuffix}`
      }
      detailFields={[
        {
          label: t.lecturerInfo.colName,
          value: (f) => trData(f.fullName, currentLang),
        },
        {
          label: t.lecturerInfo.colTitle,
          value: (f) => trData(f.title, currentLang),
        },
        { label: t.lecturerInfo.colPhdAdvisees, value: (f) => f.phdAdvisees },
        {
          label: t.lecturerInfo.colBachelorAdvisees,
          value: (f) => f.bachelorAdvisees,
        },
        { label: t.lecturerInfo.colProjectsLed, value: (f) => f.projectsLed },
        {
          label: t.lecturerInfo.colPassport,
          value: (f) => trData(f.passport, currentLang),
        },
      ]}
      onAddNew={() =>
        setCrudModal({
          title: `${t.crud.addTitlePrefix} ${t.lecturerInfo.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.lecturerInfo[0] },
            { id: "t2", label: t.modalTabs.lecturerInfo[1] },
            { id: "t3", label: t.modalTabs.lecturerInfo[2] },
          ],
          editingStt: null,
          initialValues: {
            title: "Tiến sĩ",
            leadBooks: 0,
            coBooks: 0,
            phdAdvisees: 0,
            bachelorAdvisees: 0,
            projectsLed: 0,
          },
          fields: [
            { name: "fullName", label: t.lecturerInfo.colName, tab: "t1", required: true },
            { name: "title", label: t.lecturerInfo.colTitle, tab: "t1", required: true },
            { name: "englishCert", label: t.lecturerInfo.colEnglishCert, tab: "t2" },
            { name: "itCert", label: t.lecturerInfo.colItCert, tab: "t2" },
            { name: "leadBooks", label: t.lecturerInfo.colLeadBooks, tab: "t2", type: "number" },
            { name: "coBooks", label: t.lecturerInfo.colCoBooks, tab: "t2", type: "number" },
            { name: "phdAdvisees", label: t.lecturerInfo.colPhdAdvisees, tab: "t3", type: "number" },
            { name: "bachelorAdvisees", label: t.lecturerInfo.colBachelorAdvisees, tab: "t3", type: "number" },
            { name: "projectsLed", label: t.lecturerInfo.colProjectsLed, tab: "t3", type: "number" },
            { name: "passport", label: t.lecturerInfo.colPassport, tab: "t3" },
          ],
          onSave: (vals, stt) => {
            if (stt) {
              crud.updateItem(stt, vals);
              setSelectedFaculty((prev) =>
                prev?.stt === stt ? { ...prev, ...vals } : prev,
              );
              showToast(t.crud.updatedSuccess);
            } else {
              const created = crud.addItem(
                vals as Omit<FacultyProfileRecord, "stt">,
              );
              setSelectedFaculty(created);
              showToast(t.crud.addedSuccess);
            }
          },
        })
      }
      onEdit={(f) =>
        setCrudModal({
          title: `${t.crud.editTitlePrefix} ${t.lecturerInfo.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.lecturerInfo[0] },
            { id: "t2", label: t.modalTabs.lecturerInfo[1] },
            { id: "t3", label: t.modalTabs.lecturerInfo[2] },
          ],
          editingStt: f.stt,
          initialValues: f,
          fields: [
            { name: "fullName", label: t.lecturerInfo.colName, tab: "t1", required: true },
            { name: "title", label: t.lecturerInfo.colTitle, tab: "t1", required: true },
            { name: "englishCert", label: t.lecturerInfo.colEnglishCert, tab: "t2" },
            { name: "itCert", label: t.lecturerInfo.colItCert, tab: "t2" },
            { name: "leadBooks", label: t.lecturerInfo.colLeadBooks, tab: "t2", type: "number" },
            { name: "coBooks", label: t.lecturerInfo.colCoBooks, tab: "t2", type: "number" },
            { name: "phdAdvisees", label: t.lecturerInfo.colPhdAdvisees, tab: "t3", type: "number" },
            { name: "bachelorAdvisees", label: t.lecturerInfo.colBachelorAdvisees, tab: "t3", type: "number" },
            { name: "projectsLed", label: t.lecturerInfo.colProjectsLed, tab: "t3", type: "number" },
            { name: "passport", label: t.lecturerInfo.colPassport, tab: "t3" },
          ],
          onSave: (vals, stt) => {
            if (stt) {
              crud.updateItem(stt, vals);
              setSelectedFaculty((prev) =>
                prev?.stt === stt ? { ...prev, ...vals } : prev,
              );
              showToast(t.crud.updatedSuccess);
            }
          },
        })
      }
      onDelete={(f) =>
        setDeleteConfirm({
          itemLabel: f.fullName,
          onConfirm: () => {
            crud.deleteItem(f.stt);
            if (selectedFaculty?.stt === f.stt) setSelectedFaculty(null);
            setDeleteConfirm(null);
            showToast(t.crud.deletedSuccess);
          },
        })
      }
      t={t}
    />
  );
}

export function CertificatePage({
  user,
  currentLang,
  t,
  perm,
  setCrudModal,
  setDeleteConfirm,
  showToast,
  crud,
}: SharedPageProps & { crud: CrudHandle<CertificateRecord> }) {
  const [search, setSearch] = useState("");
  const [genderFilter, setGenderFilter] = useState("all");
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(
    null,
  );

  return (
    <TableList<CertificateRecord>
      breadcrumbLabel={t.nav.certificate}
      title={t.certificate.listTitle}
      data={crud.items}
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder={t.certificate.searchPlaceholder}
      searchPredicate={(c, q) =>
        c.fullName.toLowerCase().includes(q) ||
        c.major.toLowerCase().includes(q) ||
        trData(c.major, currentLang).toLowerCase().includes(q)
      }
      filter={{
        value: genderFilter,
        onChange: setGenderFilter,
        options: [
          { value: "all", label: `${t.certificate.colGender}: ${t.crud.all}` },
          { value: "Nam", label: trData("Nam", currentLang) },
          { value: "Nữ", label: trData("Nữ", currentLang) },
        ],
        predicate: (c, f) => c.gender === f,
      }}
      canCreate={user.role === "admin" && perm("certificate").create}
      canEdit={user.role === "admin" && perm("certificate").edit}
      canDelete={user.role === "admin" && perm("certificate").delete}
      selectedItem={selectedCert}
      onSelectItem={setSelectedCert}
      columns={[
        {
          key: "stt",
          header: t.crud.stt,
          className: "table-col-stt",
          render: (c) => c.stt,
        },
        {
          key: "fullName",
          header: t.certificate.colName,
          render: (c, sel) => (
            <strong style={{ color: sel ? "#BE123C" : "inherit" }}>
              {c.fullName}
            </strong>
          ),
        },
        { key: "dob", header: t.certificate.colDob, render: (c) => c.dob },
        {
          key: "birthPlace",
          header: t.certificate.colBirthPlace,
          render: (c) => trData(c.birthPlace, currentLang),
        },
        {
          key: "gender",
          header: t.certificate.colGender,
          render: (c) => trData(c.gender, currentLang),
        },
        {
          key: "academicDegree",
          header: t.certificate.colDegree,
          render: (c) => trData(c.academicDegree, currentLang),
        },
        {
          key: "major",
          header: t.certificate.colMajor,
          render: (c) => trData(c.major, currentLang),
        },
        {
          key: "certTypes",
          header: t.certificate.colCertTypes,
          render: (c) => trData(c.certTypes, currentLang),
        },
      ]}
      detailTitle={(c) => `${c.fullName} - ${t.certificate.detailSuffix}`}
      detailFields={[
        { label: t.certificate.colName, value: (c) => c.fullName },
        {
          label: t.certificate.colPedagogy,
          value: (c) => trData(c.pedagogyCert, currentLang),
        },
        {
          label: t.certificate.colManager,
          value: (c) => trData(c.managerCert, currentLang),
        },
        {
          label: t.certificate.colItAdvanced,
          value: (c) => trData(c.itAdvancedCert, currentLang),
        },
        { label: t.certificate.colEntryYear, value: (c) => c.entryYear },
      ]}
      onAddNew={() =>
        setCrudModal({
          title: `${t.crud.addTitlePrefix} ${t.certificate.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.certificate[0] },
            { id: "t2", label: t.modalTabs.certificate[1] },
            { id: "t3", label: t.modalTabs.certificate[2] },
          ],
          editingStt: null,
          initialValues: {
            gender: "Nam",
            academicDegree: "Tiến sĩ",
            entryYear: 2020,
          },
          fields: [
            { name: "fullName", label: t.certificate.colName, tab: "t1", required: true },
            { name: "lecturerCode", label: t.certificate.colLecturerCode, tab: "t1", placeholder: "GV-001" },
            { name: "dob", label: t.certificate.colDob, tab: "t1", type: "date", placeholder: "12/05/1985" },
            {
              name: "gender",
              label: t.certificate.colGender,
              tab: "t1",
              type: "select",
              options: [
                { value: "Nam", label: trData("Nam", currentLang) },
                { value: "Nữ", label: trData("Nữ", currentLang) },
              ],
            },
            { name: "birthPlace", label: t.certificate.colBirthPlace, tab: "t1" },
            { name: "unit", label: t.certificate.colUnit, tab: "t2" },
            { name: "major", label: t.certificate.colMajor, tab: "t2", required: true },
            { name: "academicDegree", label: t.certificate.colDegree, tab: "t2" },
            { name: "entryYear", label: t.certificate.colEntryYear, tab: "t2", type: "number" },
            { name: "certNumber", label: t.certificate.colCertNumber, tab: "t3", placeholder: "CCSP-2024-01" },
            { name: "certTypes", label: t.certificate.colCertTypes, tab: "t3" },
            { name: "issueDate", label: t.certificate.colIssueDate, tab: "t3", type: "date", placeholder: "18/08/2020" },
            { name: "issuedBy", label: t.certificate.colIssuedBy, tab: "t3", placeholder: "ĐHQGHN" },
            { name: "certStatus", label: t.certificate.colCertStatus, tab: "t3" },
            { name: "notes", label: t.crud.notes, tab: "t3", type: "textarea" },
          ],
          onSave: (vals, stt) => {
            if (stt) {
              crud.updateItem(stt, vals);
              setSelectedCert((prev) =>
                prev?.stt === stt ? { ...prev, ...vals } : prev,
              );
              showToast(t.crud.updatedSuccess);
            } else {
              const created = crud.addItem(
                vals as Omit<CertificateRecord, "stt">,
              );
              setSelectedCert(created);
              showToast(t.crud.addedSuccess);
            }
          },
        })
      }
      onEdit={(c) =>
        setCrudModal({
          title: `${t.crud.editTitlePrefix} ${t.certificate.modalTitle}`,
          tabs: [
            { id: "t1", label: t.modalTabs.certificate[0] },
            { id: "t2", label: t.modalTabs.certificate[1] },
            { id: "t3", label: t.modalTabs.certificate[2] },
          ],
          editingStt: c.stt,
          initialValues: c,
          fields: [
            { name: "fullName", label: t.certificate.colName, tab: "t1", required: true },
            { name: "dob", label: t.certificate.colDob, tab: "t1", type: "date" },
            { name: "birthPlace", label: t.certificate.colBirthPlace, tab: "t1" },
            {
              name: "gender",
              label: t.certificate.colGender,
              tab: "t1",
              type: "select",
              options: [
                { value: "Nam", label: trData("Nam", currentLang) },
                { value: "Nữ", label: trData("Nữ", currentLang) },
              ],
            },
            { name: "academicDegree", label: t.certificate.colDegree, tab: "t2" },
            { name: "major", label: t.certificate.colMajor, tab: "t2", required: true },
            { name: "entryYear", label: t.certificate.colEntryYear, tab: "t2", type: "number" },
            { name: "certTypes", label: t.certificate.colCertTypes, tab: "t3" },
            { name: "pedagogyCert", label: t.certificate.colPedagogy, tab: "t3" },
            { name: "managerCert", label: t.certificate.colManager, tab: "t3" },
            { name: "itBasicCert", label: t.certificate.colItBasic, tab: "t3" },
            { name: "itAdvancedCert", label: t.certificate.colItAdvanced, tab: "t3" },
          ],
          onSave: (vals, stt) => {
            if (stt) {
              crud.updateItem(stt, vals);
              setSelectedCert((prev) =>
                prev?.stt === stt ? { ...prev, ...vals } : prev,
              );
              showToast(t.crud.updatedSuccess);
            }
          },
        })
      }
      onDelete={(c) =>
        setDeleteConfirm({
          itemLabel: c.fullName,
          onConfirm: () => {
            crud.deleteItem(c.stt);
            if (selectedCert?.stt === c.stt) setSelectedCert(null);
            setDeleteConfirm(null);
            showToast(t.crud.deletedSuccess);
          },
        })
      }
      t={t}
    />
  );
}

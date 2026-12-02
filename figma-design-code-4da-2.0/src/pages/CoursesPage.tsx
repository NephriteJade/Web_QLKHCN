import { useState } from "react";
import { TableList } from "@src/components/common/TableList";
import type { CrudHandle, SharedPageProps } from "@src/types";
import type { CourseRow } from "@src/types";
import { trData } from "@src/utils/i18n";

interface CoursesPageProps extends SharedPageProps {
  crud: CrudHandle<CourseRow>;
}

export function CoursesPage({
  user,
  currentLang,
  t,
  perm,
  setCrudModal,
  setDeleteConfirm,
  showToast,
  crud,
}: CoursesPageProps) {
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [selectedCourse, setSelectedCourse] = useState<CourseRow | null>(null);

  return (
    <TableList<CourseRow>
      breadcrumbLabel={t.nav.courses}
      title={t.nav.courses}
      data={crud.items}
      searchQuery={search}
      onSearchChange={setSearch}
      searchPlaceholder={t.courses.searchPlaceholder}
      searchPredicate={(c, q) =>
        c.name.toLowerCase().includes(q) ||
        trData(c.name, currentLang).toLowerCase().includes(q) ||
        (c.code || "").toLowerCase().includes(q) ||
        (c.lecturer || "").toLowerCase().includes(q)
      }
      filter={{
        value: levelFilter,
        onChange: setLevelFilter,
        options: [
          { value: "all", label: t.courses.allLevels },
          { value: "Cử nhân", label: t.courses.levelBachelor },
          { value: "Thạc sĩ", label: t.courses.levelMaster },
          { value: "Tiến sĩ", label: t.courses.levelPhd },
        ],
        predicate: (c, f) => !c.level || c.level === f,
      }}
      canCreate={user.role === "admin" && perm("courses").create}
      canEdit={user.role === "admin" && perm("courses").edit}
      canDelete={user.role === "admin" && perm("courses").delete}
      selectedItem={selectedCourse}
      onSelectItem={setSelectedCourse}
      columns={[
        {
          key: "stt",
          header: t.crud.stt,
          className: "table-col-stt",
          render: (c) => c.stt,
        },
        {
          key: "name",
          header: t.courses.fieldName,
          render: (c, sel) => (
            <strong style={{ color: sel ? "#BE123C" : "inherit" }}>
              {trData(c.name, currentLang)}
            </strong>
          ),
        },
        {
          key: "code",
          header: t.courses.colCode,
          render: (c) => c.code || "—",
        },
        {
          key: "level",
          header: t.courses.colLevel,
          render: (c) => trData(c.level || "Thạc sĩ", currentLang),
        },
        {
          key: "program",
          header: t.courses.colProgram,
          render: (c) => trData(c.program || "Khoa học máy tính", currentLang),
        },
        {
          key: "lecturer",
          header: t.courses.colLecturer,
          render: (c) => trData(c.lecturer, currentLang) || "—",
        },
      ]}
      detailTitle={(c) => `${c.code || c.stt} - ${trData(c.name, currentLang)}`}
      detailFields={[
        { label: t.courses.fieldCode, value: (c) => c.code || "—" },
        { label: t.courses.fieldName, value: (c) => trData(c.name, currentLang) },
        {
          label: t.courses.fieldLevel,
          value: (c) => trData(c.level || "Thạc sĩ", currentLang),
        },
        {
          label: t.courses.fieldProgram,
          value: (c) => trData(c.program || "—", currentLang),
        },
        { label: t.courses.fieldCredits, value: (c) => c.credits ?? 3 },
        {
          label: t.courses.fieldAcademicYear,
          value: (c) => c.academicYear || "2025-2026",
        },
        {
          label: t.courses.fieldLecturer,
          value: (c) => trData(c.lecturer, currentLang) || "—",
        },
        {
          label: t.courses.fieldLanguage,
          value: (c) => trData(c.language || "Tiếng Anh", currentLang),
        },
      ]}
      onAddNew={() =>
        setCrudModal({
          title: t.courses.modalTitleAdd,
          tabs: [
            { id: "t1", label: t.courses.tabInfo },
            { id: "t2", label: t.courses.tabLecturer },
            { id: "t3", label: t.courses.tabSchedule },
          ],
          showUpload: true,
          editingStt: null,
          initialValues: {
            code: "MEE23012",
            level: "Thạc sĩ",
            program: "Khoa học máy tính",
            credits: 3,
            academicYear: "2025-2026",
            coLecturer: "Chưa có đồng hướng dẫn",
            language: "Tiếng Anh",
            startDate: "10/09/2026",
            endDate: "20/12/2027",
            status: "Đang diễn ra",
          },
          fields: [
            { name: "code", label: t.courses.fieldCode, tab: "t1", required: true },
            { name: "name", label: t.courses.fieldName, tab: "t1", required: true },
            {
              name: "level",
              label: t.courses.fieldLevel,
              tab: "t1",
              type: "select",
              options: [
                { value: "Cử nhân", label: t.courses.levelBachelor },
                { value: "Thạc sĩ", label: t.courses.levelMaster },
                { value: "Tiến sĩ", label: t.courses.levelPhd },
              ],
            },
            { name: "program", label: t.courses.fieldProgram, tab: "t1", required: true },
            { name: "credits", label: t.courses.fieldCredits, tab: "t1", type: "number" },
            {
              name: "academicYear",
              label: t.courses.fieldAcademicYear,
              tab: "t1",
              placeholder: "2025-2026",
            },
            { name: "lecturer", label: t.courses.fieldLecturer, tab: "t2", required: true },
            { name: "coLecturer", label: t.courses.fieldCoLecturer, tab: "t2" },
            {
              name: "language",
              label: t.courses.fieldLanguage,
              tab: "t2",
              type: "select",
              options: [
                { value: "Tiếng Anh", label: trData("Tiếng Anh", currentLang) },
                { value: "Tiếng Nhật", label: trData("Tiếng Nhật", currentLang) },
                { value: "Tiếng Việt", label: trData("Tiếng Việt", currentLang) },
              ],
            },
            {
              name: "startDate",
              label: t.courses.fieldStartDate,
              tab: "t3",
              type: "date",
              required: true,
            },
            {
              name: "endDate",
              label: t.courses.fieldEndDate,
              tab: "t3",
              type: "date",
              required: true,
            },
            {
              name: "status",
              label: t.courses.fieldStatus,
              tab: "t3",
              type: "select",
              options: [
                { value: "Đang diễn ra", label: t.statuses.ongoing },
                { value: "Đã hoàn thành", label: t.statuses.done },
              ],
            },
            { name: "notes", label: t.crud.notes, tab: "t3", type: "textarea" },
          ],
          onSave: (vals, stt) => {
            if (stt) {
              crud.updateItem(stt, vals);
              setSelectedCourse((prev) =>
                prev?.stt === stt ? { ...prev, ...vals } : prev,
              );
              showToast(t.crud.updatedSuccess);
            } else {
              const created = crud.addItem(vals as Omit<CourseRow, "stt">);
              setSelectedCourse(created);
              showToast(t.crud.addedSuccess);
            }
          },
        })
      }
      onEdit={(c) =>
        setCrudModal({
          title: t.courses.modalTitleEdit,
          tabs: [
            { id: "t1", label: t.courses.tabInfo },
            { id: "t2", label: t.courses.tabLecturer },
            { id: "t3", label: t.courses.tabSchedule },
          ],
          showUpload: true,
          editingStt: c.stt,
          initialValues: c,
          fields: [
            { name: "code", label: t.courses.fieldCode, tab: "t1", required: true },
            { name: "name", label: t.courses.fieldName, tab: "t1", required: true },
            {
              name: "level",
              label: t.courses.fieldLevel,
              tab: "t1",
              type: "select",
              options: [
                { value: "Cử nhân", label: t.courses.levelBachelor },
                { value: "Thạc sĩ", label: t.courses.levelMaster },
                { value: "Tiến sĩ", label: t.courses.levelPhd },
              ],
            },
            { name: "program", label: t.courses.fieldProgram, tab: "t1", required: true },
            { name: "credits", label: t.courses.fieldCredits, tab: "t1", type: "number" },
            { name: "academicYear", label: t.courses.fieldAcademicYear, tab: "t1" },
            { name: "lecturer", label: t.courses.fieldLecturer, tab: "t2", required: true },
            { name: "coLecturer", label: t.courses.fieldCoLecturer, tab: "t2" },
            {
              name: "language",
              label: t.courses.fieldLanguage,
              tab: "t2",
              type: "select",
              options: [
                { value: "Tiếng Anh", label: trData("Tiếng Anh", currentLang) },
                { value: "Tiếng Nhật", label: trData("Tiếng Nhật", currentLang) },
                { value: "Tiếng Việt", label: trData("Tiếng Việt", currentLang) },
              ],
            },
            {
              name: "startDate",
              label: t.courses.fieldStartDate,
              tab: "t3",
              type: "date",
              required: true,
            },
            {
              name: "endDate",
              label: t.courses.fieldEndDate,
              tab: "t3",
              type: "date",
              required: true,
            },
            {
              name: "status",
              label: t.courses.fieldStatus,
              tab: "t3",
              type: "select",
              options: [
                { value: "Đang diễn ra", label: t.statuses.ongoing },
                { value: "Đã hoàn thành", label: t.statuses.done },
              ],
            },
            { name: "notes", label: t.crud.notes, tab: "t3", type: "textarea" },
          ],
          onSave: (vals, stt) => {
            if (stt) {
              crud.updateItem(stt, vals);
              setSelectedCourse((prev) =>
                prev?.stt === stt ? { ...prev, ...vals } : prev,
              );
              showToast(t.crud.updatedSuccess);
            }
          },
        })
      }
      onDelete={(c) =>
        setDeleteConfirm({
          itemLabel: trData(c.name, currentLang),
          onConfirm: () => {
            crud.deleteItem(c.stt);
            if (selectedCourse?.stt === c.stt) setSelectedCourse(null);
            setDeleteConfirm(null);
            showToast(t.crud.deletedSuccess);
          },
        })
      }
      t={t}
    />
  );
}

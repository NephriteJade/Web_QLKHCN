import { useState, useEffect, useRef, useMemo } from "react";
import type { FormEvent, ReactNode } from "react";

import "@/styles/dashboard.css";
import { authService } from "@/services/authService";
import type { Role, User } from "@/services/authService";
import {
  getEffectiveModulePermission,
  getEffectiveRolePermissions,
  saveUserPermissionOverride,
  PERMISSION_MODULES,
  DEFAULT_ROLE_PERMISSIONS,
} from "@/services/permissionService";
import type { PermissionModuleKey, RolePermissionMap } from "@/services/permissionService";
import { EyeIcon, EyeOffIcon, LockIcon } from "@/components/login/login-icons";
import { TRANSLATIONS } from "@/i18n/translations";
import type { Language } from "@/i18n/translations";
import { useCrud } from "@/hooks/useCrud";
import { TableList } from "@/components/crud/TableList";
import { ModalForm } from "@/components/crud/ModalForm";
import type { FormFieldSchema, ModalTabDef } from "@/components/crud/ModalForm";
import { DeleteConfirm } from "@/components/crud/DeleteConfirm";
import {
  HomeNavIcon,
  OverviewNavIcon,
  CoursesNavIcon,
  PublicationsNavIcon,
  MasterGuideNavIcon,
  BachelorGuideNavIcon,
  StudentResearchNavIcon,
  LecturerTopicNavIcon,
  PhdCandidateNavIcon,
  LecturerInfoNavIcon,
  CertificateNavIcon,
  AccountNavIcon,
  ConferenceNavIcon,
  BellIcon,
  BlackUserAvatar,
  ChevronDownIcon,
  LanguageGlobeIcon,
  CheckAllIcon,
} from "./dashboard-icons";
import {
  INITIAL_COURSES,
  INITIAL_NOTIFICATIONS,
  OVERVIEW_TASKS,
  INITIAL_PUBLICATIONS,
  INITIAL_MASTER_THESES,
  INITIAL_BACHELOR_THESES,
  INITIAL_STUDENT_RESEARCH,
  INITIAL_FACULTY_TOPICS,
  INITIAL_PHD_CANDIDATES,
  INITIAL_FACULTY_PROFILES,
  INITIAL_CERTIFICATES,
  INITIAL_ACCOUNTS,
  INITIAL_CONFERENCES,
  trData,
} from "./dashboard-data";
import type {
  CourseRow,
  NotificationItem,
  OverviewTask,
  PublicationRecord,
  MasterThesisRecord,
  BachelorThesisRecord,
  StudentResearchRecord,
  FacultyTopicRecord,
  PhdCandidateRecord,
  FacultyProfileRecord,
  CertificateRecord,
  AccountRecord,
  ConferenceRecord,
  WorkflowFields,
} from "./dashboard-data";

const IMG = "https://api.builder.io/api/v1/image/assets/TEMP";

const SCENE = {
  ground: `${IMG}/a3e936430f2fda9660e24c569d6728b654836e3c?width=2400`,
  pond: `${IMG}/7833e0ce8cb72faf826eb58beb19babde88c8f08?width=1200`,
  fish: `${IMG}/824b4985c2276e7aff6e7a85149112508c900a19?width=400`,
  branch: `${IMG}/a9e77573916d73001191c1b982b7f2e1a5604296?width=1200`,
  bloom: `${IMG}/bac7f2c1fdf178f4f71417037d0a200566a1b686?width=400`,
  stem: `${IMG}/8751bf80f28b2478d925a2629bd4ed18ac0ee4a8?width=240`,
  hills: `${IMG}/208cdf7f059d831e198078ddea45cbb7afe45876?width=1800`,
  reeds: `${IMG}/5477b0284bb0ea2a4972353213844bc56fcba7e9?width=800`,
};

const LOGO = `${IMG}/c77277e559dc06d5c7bceac4eedfd00fd03dcf64?width=120`;

export type NavItemKey =
  | "home"
  | "overview"
  | "courses"
  | "publications"
  | "master-guide"
  | "bachelor-guide"
  | "student-research"
  | "lecturer-topics"
  | "phd"
  | "lecturer-info"
  | "certificate"
  | "accounts"
  | "conference"
  | "change-password";

interface ActiveCrudModal {
  title: string;
  tabs?: ModalTabDef[];
  fields: FormFieldSchema[];
  editingStt: string | null;
  initialValues: Record<string, any> | null;
  showUpload?: boolean;
  onSave: (values: Record<string, any>, editingStt: string | null) => void;
}

interface ActiveDeleteConfirm {
  itemLabel: string;
  onConfirm: () => void;
}

export function DashboardPage({
  user: initialUser,
  onLogout,
}: {
  user: User;
  onLogout: () => void;
}) {
  const [user, setUser] = useState<User>(initialUser);
  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);
  // Đa ngôn ngữ (Language State + localStorage)
  const [currentLang, setCurrentLang] = useState<Language>(() => {
    if (typeof window === "undefined") return "vi";
    const saved = window.localStorage.getItem("vju_lang");
    return saved === "en" || saved === "ja" || saved === "vi" ? saved : "vi";
  });
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("vju_lang", currentLang);
    }
  }, [currentLang]);

  const t = TRANSLATIONS[currentLang];

  // Điều hướng phân hệ
  const [currentView, setCurrentView] = useState<NavItemKey>("home");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Menu người dùng
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  // Toast thông báo nổi
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3500);
  };

  // Hệ thống Thông báo (Notification System + localStorage)
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    if (typeof window === "undefined") return INITIAL_NOTIFICATIONS;
    try {
      const saved = window.localStorage.getItem("vju_notifications");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_NOTIFICATIONS;
  });
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const [selectedNotif, setSelectedNotif] = useState<NotificationItem | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem("vju_notifications", JSON.stringify(notifications));
      } catch {
        // ignore
      }
    }
  }, [notifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const notifText = (item: NotificationItem, field: "title" | "content") =>
    item.i18n?.[currentLang]?.[field] || trData(item[field], currentLang);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast(t.markAllRead);
  };

  const handleOpenNotification = (item: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
    );
    setIsNotifOpen(false);
    const target = item.targetView as NavItemKey | undefined;
    if (target && SIDEBAR_ITEMS.some((nav) => nav.id === target)) {
      setCurrentView(target);
      setSelectedNotif(null);
      return;
    }
    setSelectedNotif(item);
  };

  // Đổi mật khẩu
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [isPasswordConfirmOpen, setIsPasswordConfirmOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Yêu cầu bổ sung hồ sơ (Admin)
  const [supplementRequest, setSupplementRequest] = useState<{
    label: string;
    onSubmit: (note: string) => void;
  } | null>(null);
  const [supplementNote, setSupplementNote] = useState("");
  const [supplementError, setSupplementError] = useState<string | null>(null);

  // Click Outside Detection
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (langRef.current && !langRef.current.contains(target)) {
        setIsLangMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(target)) {
        setIsNotifOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const roleLabel =
    user.role === "student"
      ? t.studentRole
      : user.role === "teacher"
        ? t.teacherRole
        : t.adminRole;

  const permissionLabel =
    user.role === "student"
      ? t.studentPerm
      : user.role === "teacher"
        ? t.teacherPerm
        : t.superAdminPerm;

  // Danh sách mục Sidebar phân quyền theo vai trò
  const ALL_SIDEBAR_ITEMS: {
    id: NavItemKey;
    label: string;
    icon: (active: boolean) => ReactNode;
    roles: Role[];
  }[] = [
    { id: "home", label: t.nav.home, icon: () => <HomeNavIcon />, roles: ["admin", "student", "teacher"] },
    { id: "overview", label: t.nav.overview, icon: () => <OverviewNavIcon />, roles: ["admin", "student", "teacher"] },
    { id: "courses", label: t.nav.courses, icon: () => <CoursesNavIcon />, roles: ["admin", "student", "teacher"] },
    { id: "publications", label: t.nav.publications, icon: () => <PublicationsNavIcon />, roles: ["admin"] },
    { id: "master-guide", label: t.nav.masterGuide, icon: () => <MasterGuideNavIcon />, roles: ["admin", "teacher"] },
    { id: "bachelor-guide", label: t.nav.bachelorGuide, icon: () => <BachelorGuideNavIcon />, roles: ["admin", "student", "teacher"] },
    { id: "student-research", label: t.nav.studentResearch, icon: () => <StudentResearchNavIcon />, roles: ["admin", "student", "teacher"] },
    { id: "lecturer-topics", label: t.nav.lecturerTopics, icon: () => <LecturerTopicNavIcon />, roles: ["admin", "teacher"] },
    { id: "phd", label: t.nav.phd, icon: () => <PhdCandidateNavIcon />, roles: ["admin", "teacher"] },
    { id: "lecturer-info", label: t.nav.lecturerInfo, icon: () => <LecturerInfoNavIcon />, roles: ["admin", "teacher"] },
    { id: "certificate", label: t.nav.certificate, icon: () => <CertificateNavIcon />, roles: ["admin", "teacher"] },
    { id: "accounts", label: t.nav.accounts, icon: () => <AccountNavIcon />, roles: ["admin", "student", "teacher"] },
    { id: "conference", label: t.nav.conference, icon: () => <ConferenceNavIcon />, roles: ["admin", "student", "teacher"] },
  ];

  const SIDEBAR_ITEMS = ALL_SIDEBAR_ITEMS.filter((item) =>
    item.roles.includes(user.role || "admin")
  );

  useEffect(() => {
    if (
      currentView !== "change-password" &&
      !SIDEBAR_ITEMS.some((item) => item.id === currentView)
    ) {
      setCurrentView("home");
    }
  }, [user.role, currentView]);

  // ---------------- WORKFLOW HELPERS (PHÊ DUYỆT & THÔNG BÁO) ----------------
  type WorkflowNotifKind = "submitted" | "approved" | "supplement" | "perm";

  const buildWorkflowNotification = (
    kind: WorkflowNotifKind,
    label: string,
    targetView: NavItemKey,
  ): NotificationItem => {
    const keyMap = {
      submitted: {
        title: "submittedTitle",
        prefix: "submittedPrefix",
        suffix: "submittedSuffix",
      },
      approved: {
        title: "approvedTitle",
        prefix: "approvedPrefix",
        suffix: "approvedSuffix",
      },
      supplement: {
        title: "supplementTitle",
        prefix: "supplementPrefix",
        suffix: "supplementSuffix",
      },
      perm: {
        title: "permTitle",
        prefix: "permPrefix",
        suffix: "permSuffix",
      },
    } as const;
    const key = keyMap[kind];
    const build = (lang: Language) => {
      const w = TRANSLATIONS[lang].workflowNotifs;
      return {
        title: w[key.title],
        content: `${w[key.prefix]} ${trData(label, lang)} ${w[key.suffix]}`,
      };
    };
    const currentText = build(currentLang);
    return {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: currentText.title,
      content: currentText.content,
      time: trData("Vừa xong", currentLang),
      category: "Hệ thống",
      read: false,
      targetView,
      i18n: { en: build("en"), ja: build("ja") },
    };
  };

  const pushWorkflowNotification = (
    kind: WorkflowNotifKind,
    label: string,
    targetView: NavItemKey,
  ) => {
    setNotifications((prev) => [
      buildWorkflowNotification(kind, label, targetView),
      ...prev,
    ]);
  };

  const makeWorkflowOptions = <T extends WorkflowFields & { stt: string }>(
    labelOf: (record: T) => string,
    targetView: NavItemKey,
  ) => ({
    workflow: true,
    getWorkflowFields: (
      _record: Partial<T>,
      mode: "create" | "update",
    ): Partial<T> => {
      const now = new Date().toISOString();
      if (user.role === "admin") {
        if (mode === "create") {
          return {
            approvalStatus: "approved",
            approvedBy: user.fullName,
            approvalUpdatedAt: now,
          } as Partial<T>;
        }
        return {};
      }
      return {
        approvalStatus: "pending",
        submittedBy: user.fullName,
        approvedBy: undefined,
        approvalUpdatedAt: now,
      } as Partial<T>;
    },
    onWorkflowSubmit: (record: T) => {
      if (record.approvalStatus === "pending") {
        pushWorkflowNotification("submitted", labelOf(record), targetView);
      }
    },
  });

  const approveRecord = <T extends WorkflowFields & { stt: string }>(
    item: T,
    crud: { updateItem: (stt: string, patch: Partial<T>) => void },
    setSelected: (updater: (prev: T | null) => T | null) => void,
    label: string,
    targetView: NavItemKey,
  ) => {
    const patch = {
      approvalStatus: "approved",
      approvalNote: "",
      approvedBy: user.fullName,
      approvalUpdatedAt: new Date().toISOString(),
    } as Partial<T>;
    crud.updateItem(item.stt, patch);
    setSelected((prev) =>
      prev && prev.stt === item.stt ? { ...prev, ...patch } : prev,
    );
    pushWorkflowNotification("approved", label, targetView);
    showToast(t.approval.approveSuccess);
  };

  const openSupplementRequest = <T extends WorkflowFields & { stt: string }>(
    item: T,
    crud: { updateItem: (stt: string, patch: Partial<T>) => void },
    setSelected: (updater: (prev: T | null) => T | null) => void,
    label: string,
    targetView: NavItemKey,
  ) => {
    setSupplementNote("");
    setSupplementError(null);
    setSupplementRequest({
      label,
      onSubmit: (note) => {
        const patch = {
          approvalStatus: "supplement",
          approvalNote: note,
          approvedBy: user.fullName,
          approvalUpdatedAt: new Date().toISOString(),
        } as Partial<T>;
        crud.updateItem(item.stt, patch);
        setSelected((prev) =>
          prev && prev.stt === item.stt ? { ...prev, ...patch } : prev,
        );
        pushWorkflowNotification("supplement", label, targetView);
        showToast(t.approval.supplementSuccess);
        setSupplementRequest(null);
      },
    });
  };

  // ---------------- CRUD HOOKS (LƯU BỀN VỮNG QUA LOCALSTORAGE) ----------------
  const overviewTasksCrud = useCrud<OverviewTask>("vju_overview_tasks", OVERVIEW_TASKS);
  const coursesCrud = useCrud<CourseRow>("vju_courses", INITIAL_COURSES);
  const publicationsCrud = useCrud<PublicationRecord>(
    "vju_publications",
    INITIAL_PUBLICATIONS,
    makeWorkflowOptions<PublicationRecord>((r) => r.title, "publications"),
  );
  const masterCrud = useCrud<MasterThesisRecord>(
    "vju_master_theses",
    INITIAL_MASTER_THESES,
    makeWorkflowOptions<MasterThesisRecord>((r) => r.thesisName, "master-guide"),
  );
  const bachelorCrud = useCrud<BachelorThesisRecord>(
    "vju_bachelor_theses",
    INITIAL_BACHELOR_THESES,
    makeWorkflowOptions<BachelorThesisRecord>((r) => r.capstoneName, "bachelor-guide"),
  );
  const studentResearchCrud = useCrud<StudentResearchRecord>(
    "vju_student_research",
    INITIAL_STUDENT_RESEARCH,
    makeWorkflowOptions<StudentResearchRecord>((r) => r.topicName, "student-research"),
  );
  const facultyTopicsCrud = useCrud<FacultyTopicRecord>(
    "vju_faculty_topics",
    INITIAL_FACULTY_TOPICS,
    makeWorkflowOptions<FacultyTopicRecord>((r) => r.title, "lecturer-topics"),
  );
  const phdCrud = useCrud<PhdCandidateRecord>(
    "vju_phd_candidates",
    INITIAL_PHD_CANDIDATES,
    makeWorkflowOptions<PhdCandidateRecord>((r) => r.thesis, "phd"),
  );
  const facultyProfilesCrud = useCrud<FacultyProfileRecord>("vju_faculty_profiles", INITIAL_FACULTY_PROFILES);
  const certificatesCrud = useCrud<CertificateRecord>("vju_certificates", INITIAL_CERTIFICATES);
  const accountsCrud = useCrud<AccountRecord>("vju_accounts", INITIAL_ACCOUNTS);
  const conferencesCrud = useCrud<ConferenceRecord>(
    "vju_conferences",
    INITIAL_CONFERENCES,
    makeWorkflowOptions<ConferenceRecord>((r) => r.conference, "conference"),
  );

  // ---------------- STATE TÌM KIẾM, BỘ LỌC & BẢN GHI ĐANG CHỌN (MẶC ĐỊNH ẨN) ----------------
  const [overviewSearch, setOverviewSearch] = useState("");
  const [overviewStatusFilter, setOverviewStatusFilter] = useState("all");
  const [selectedOverviewTask, setSelectedOverviewTask] = useState<OverviewTask | null>(null);

  // Học phần (Courses)
  const [courseSearch, setCourseSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [selectedCourse, setSelectedCourse] = useState<CourseRow | null>(null);

  // Các phân hệ dùng chung TableList + ModalForm + DeleteConfirm
  const [pubSearch, setPubSearch] = useState("");
  const [pubTypeFilter, setPubTypeFilter] = useState("all");
  const [selectedPub, setSelectedPub] = useState<PublicationRecord | null>(null);

  const [masterSearch, setMasterSearch] = useState("");
  const [masterStatusFilter, setMasterStatusFilter] = useState("all");
  const [selectedMaster, setSelectedMaster] = useState<MasterThesisRecord | null>(null);

  const [bachelorSearch, setBachelorSearch] = useState("");
  const [bachelorStatusFilter, setBachelorStatusFilter] = useState("all");
  const [selectedBachelor, setSelectedBachelor] = useState<BachelorThesisRecord | null>(null);

  const [researchSearch, setResearchSearch] = useState("");
  const [researchStatusFilter, setResearchStatusFilter] = useState("all");
  const [selectedResearch, setSelectedResearch] = useState<StudentResearchRecord | null>(null);

  const [topicSearch, setTopicSearch] = useState("");
  const [topicTypeFilter, setTopicTypeFilter] = useState("all");
  const [selectedTopic, setSelectedTopic] = useState<FacultyTopicRecord | null>(null);

  const [phdSearch, setPhdSearch] = useState("");
  const [phdStatusFilter, setPhdStatusFilter] = useState("all");
  const [selectedPhd, setSelectedPhd] = useState<PhdCandidateRecord | null>(null);

  const [facultySearch, setFacultySearch] = useState("");
  const [facultyTitleFilter, setFacultyTitleFilter] = useState("all");
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyProfileRecord | null>(null);

  const [certSearch, setCertSearch] = useState("");
  const [certGenderFilter, setCertGenderFilter] = useState("all");
  const [selectedCert, setSelectedCert] = useState<CertificateRecord | null>(null);

  const [accountSearch, setAccountSearch] = useState("");
  const [accountStatusFilter, setAccountStatusFilter] = useState("all");
  const [selectedAccount, setSelectedAccount] = useState<AccountRecord | null>(null);

  const [confSearch, setConfSearch] = useState("");
  const [confStatusFilter, setConfStatusFilter] = useState("all");
  const [selectedConf, setSelectedConf] = useState<ConferenceRecord | null>(null);

  // Modal CRUD dùng chung, Xác nhận xóa & Phân quyền Admin
  const [crudModal, setCrudModal] = useState<ActiveCrudModal | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<ActiveDeleteConfirm | null>(null);
  const [permModalTarget, setPermModalTarget] = useState<AccountRecord | null>(null);
  const [permDraftRole, setPermDraftRole] = useState<Role>("student");
  const [permDraftModules, setPermDraftModules] = useState<RolePermissionMap>(
    DEFAULT_ROLE_PERMISSIONS.student
  );
  const [permVersion, setPermVersion] = useState(0);

  const perm = (moduleKey: PermissionModuleKey) => {
    void permVersion;
    return getEffectiveModulePermission(user.role || "admin", moduleKey, user.code, user.email);
  };

  const mapRoleLabelToRole = (r: string): Role => {
    const low = r.toLowerCase();
    if (low.includes("quản trị") || low.includes("admin")) return "admin";
    if (low.includes("giảng viên") || low.includes("lecturer") || low.includes("teacher")) return "teacher";
    return "student";
  };

  const roleToVietnameseLabel = (r: Role): string =>
    r === "admin" ? "Quản trị viên" : r === "teacher" ? "Giảng viên" : "Sinh viên";

  const openPermissionModal = (acc: AccountRecord) => {
    const baseRole = mapRoleLabelToRole(acc.role);
    const effective = getEffectiveRolePermissions(baseRole, acc.code, acc.email);
    setPermModalTarget(acc);
    setPermDraftRole(baseRole);
    setPermDraftModules(effective);
  };

  const openSelfProfileEditModal = () => {
    setIsProfileModalOpen(false);
    setCrudModal({
      title: t.permissions.editOwnProfile,
      tabs: [
        { id: "t1", label: t.modalTabs.accounts[0] },
        { id: "t2", label: t.modalTabs.accounts[1] },
      ],
      editingStt: user.code || "SELF",
      initialValues: {
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        department: user.department,
        roleDisplay: roleLabel,
      },
      fields: [
        { name: "fullName", label: t.permissions.fullNameLabel, tab: "t1", required: true },
        { name: "email", label: t.permissions.emailLabel, tab: "t1", required: true },
        { name: "phone", label: t.permissions.phoneLabel, tab: "t2" },
        { name: "department", label: t.workUnit, tab: "t2" },
      ],
      onSave: (vals) => {
        const updated = authService.updateCurrentUserProfile({
          fullName: vals.fullName,
          email: vals.email,
          phone: vals.phone,
          department: vals.department,
        });
        if (updated) {
          setUser(updated);
          const ownAcc = accountsCrud.items.find(
            (a) =>
              a.code.toLowerCase() === updated.code.toLowerCase() ||
              a.email.toLowerCase() === updated.email.toLowerCase()
          );
          if (ownAcc) {
            accountsCrud.updateItem(ownAcc.stt, {
              fullName: updated.fullName,
              email: updated.email,
              unit: updated.department,
            });
          }
        }
        showToast(t.permissions.profileSavedSuccess);
      },
    });
  };

  // Helper dịch trạng thái chuẩn hóa
  const getOverviewStatusText = (status: OverviewTask["status"]) => {
    if (status === "need_supplement") return t.statuses.need_supplement;
    if (status === "processing") return t.statuses.processing;
    if (status === "on_time") return t.statuses.on_time;
    return t.statuses.done;
  };

  const getMasterStatusText = (status: MasterThesisRecord["status"]) => {
    if (status === "doing") return t.statuses.doing;
    if (status === "pending_defense") return t.statuses.pending_defense;
    return t.statuses.defended;
  };

  const getBachelorStatusText = (status: BachelorThesisRecord["status"]) => {
    return status === "doing" ? t.statuses.doing : t.statuses.defended;
  };

  const getResearchStatusText = (status: StudentResearchRecord["status"]) => {
    if (status === "doing") return t.statuses.doing_ungraded;
    if (status === "pending_report") return t.statuses.pending_report;
    return t.statuses.done;
  };

  const getPhdStatusText = (status: PhdCandidateRecord["status"]) => {
    return status === "doing" ? t.statuses.researching : t.statuses.pending_defense;
  };

  const getConfStatusText = (status: ConferenceRecord["status"]) => {
    if (status === "open") return t.statuses.open;
    if (status === "upcoming") return t.statuses.upcoming;
    return t.statuses.ended;
  };

  const stripAcademicTitle = (value: string) =>
    (value || "")
      .replace(
        /^(?:PGS|GS|TS|ThS|BS|AS|Dr|Mr|Ms|Mrs|Prof|Professor|Assoc|Tiến sĩ|Giáo sư|Giảng sư|Phó giáo sư|PhD|博士|准教授|教授|副教授)\.?\s*/i,
        "",
      )
      .trim();

  const nameMatches = (value: string | undefined, target: string) => {
    const v = stripAcademicTitle(value || "");
    const t = stripAcademicTitle(target);
    if (!v || !t) return false;
    return v.toLowerCase() === t.toLowerCase();
  };

  const isOwnStudentResearch = (r: StudentResearchRecord) => {
    const needles = [user.fullName, user.username, user.code]
      .map((v) => (v || "").trim().toLowerCase())
      .filter(Boolean);
    const owners = (r.students || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    return owners.some((owner) => needles.includes(owner));
  };

  const canEditStudentResearch = (r: StudentResearchRecord) => {
    if (user.role === "admin") return true;
    if (user.role !== "student") return true;
    if (!isOwnStudentResearch(r)) return false;
    const approvalStatus = (r as any).approvalStatus as string | undefined;
    return approvalStatus === "notSubmitted" || approvalStatus === "supplement";
  };

  const visibleStudentResearch = useMemo<StudentResearchRecord[]>(() => {
    if (user.role !== "student") return studentResearchCrud.items;
    return studentResearchCrud.items.filter((r) => isOwnStudentResearch(r));
  }, [studentResearchCrud.items, user]);

  const visibleLecturerTopics = useMemo<FacultyTopicRecord[]>(() => {
    if (user.role !== "teacher") return facultyTopicsCrud.items;
    const teacherName = stripAcademicTitle(user.fullName);
    return facultyTopicsCrud.items.filter((r) => {
      const involvedNames = [r.leader, r.title, r.members, r.unit]
        .filter(Boolean)
        .map((n) => stripAcademicTitle(n));
      const involved = involvedNames.some((n) => n.toLowerCase() === teacherName.toLowerCase());
      const memberList = (r.members || "")
        .split(",")
        .map((m) => stripAcademicTitle(m))
        .filter(Boolean);
      const isMember = memberList.some(
        (m) => m.toLowerCase() === teacherName.toLowerCase(),
      );
      return involved || isMember;
    });
  }, [facultyTopicsCrud.items, user]);

  const canEditLecturerTopic = (r: FacultyTopicRecord) => {
    if (user.role === "admin") return true;
    if (user.role !== "teacher") return false;
    const approvalStatus = (r as any).approvalStatus as string | undefined;
    return approvalStatus !== "approved";
  };

  // Xử lý nộp đổi mật khẩu
  const handlePasswordSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!oldPassword.trim()) {
      alert(t.passwordOldRequired);
      return;
    }
    if (newPassword.length < 6) {
      alert(t.passwordMinLength);
      return;
    }
    if (newPassword !== confirmPassword) {
      alert(t.passwordMismatch);
      return;
    }
    setIsPasswordConfirmOpen(true);
  };

  const handleConfirmPasswordChange = () => {
    setIsPasswordConfirmOpen(false);
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    showToast(t.passwordSuccess);
  };

  const handleChangePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordError(null);
    if (!oldPassword.trim()) {
      setPasswordError(t.passwordOldRequired);
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError(t.passwordMinLength);
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t.passwordMismatch);
      return;
    }
    const result = await authService.changePassword(oldPassword, newPassword);
    if (!result.success) {
      setPasswordError(t.passwordOldIncorrect);
      return;
    }
    setIsChangePasswordOpen(false);
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowOldPass(false);
    setShowNewPass(false);
    setShowConfirmPass(false);
    showToast(t.passwordSuccess);
  };

  const openChangePasswordModal = () => {
    setIsUserMenuOpen(false);
    setPasswordError(null);
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowOldPass(false);
    setShowNewPass(false);
    setShowConfirmPass(false);
    setIsChangePasswordOpen(true);
  };

  // KPI động cho Tài khoản
  const totalAccounts = accountsCrud.items.length;
  const activeAccounts = accountsCrud.items.filter((a) => a.status === "active").length;
  const lockedAccounts = accountsCrud.items.filter((a) => a.status === "locked").length;

  return (
    <div className="figma-portal">
      {/* HÌNH NỀN HOA SEN & HOA ĐÀO NHẬT BẢN PERSISTENT (SẮC NÉT, GIỮ NGUYÊN VỊ TRÍ) */}
      <div className="home-scene-backdrop" aria-hidden="true">
        <div className="home-scene-canvas">
          <div className="home-scene-inner">
            <img className="scene-img scene-ground" src={SCENE.ground} alt="" />
            <img className="scene-img scene-pond" src={SCENE.pond} alt="" />
            <img className="scene-img scene-fish" src={SCENE.fish} alt="" />
            <img className="scene-img scene-reeds" src={SCENE.reeds} alt="" />
            <img className="scene-img scene-branch" src={SCENE.branch} alt="" />
            <img className="scene-img scene-hills" src={SCENE.hills} alt="" />
            <img className="scene-img scene-bloom" src={SCENE.bloom} alt="" />
            <img className="scene-img scene-stem" src={SCENE.stem} alt="" />
          </div>
        </div>
      </div>

      {/* Toast thông báo nổi */}
      {toastMessage && (
        <div className="floating-toast-alert" role="status">
          <span style={{ color: "#34D399" }}>✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* HEADER CHÍNH */}
      <header className="vju-top-header">
        <div className="vju-brand-wrap">
          <button
            type="button"
            className="sidebar-toggle-btn"
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            title={t.toggleMenuTitle}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          <img className="vju-brand-logo" src={LOGO} alt="VJU Logo" />
          <div className="vju-brand-titles">
            <span className="vju-brand-school">{t.university}</span>
            <span className="vju-brand-appname">{t.systemName}</span>
          </div>
        </div>

        <div className="vju-header-right">
          {/* Language Switcher: VN / EN / JP */}
          <div className="lang-switcher-wrap" ref={langRef}>
            <button
              type="button"
              className="lang-trigger-btn"
              onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
              title={t.langSwitchTitle}
            >
              <LanguageGlobeIcon />
              <span className="lang-trigger-text">
                {currentLang === "vi" ? "VN" : currentLang === "en" ? "EN" : "JP"}
              </span>
              <ChevronDownIcon />
            </button>

            {isLangMenuOpen && (
              <div className="lang-dropdown-card">
                <button
                  type="button"
                  className={`lang-option-btn ${currentLang === "vi" ? "lang-option-btn--active" : ""}`}
                  onClick={() => {
                    setCurrentLang("vi");
                    setIsLangMenuOpen(false);
                  }}
                >
                  <span className="lang-code-tag">VN</span>
                  <span>Tiếng Việt</span>
                </button>
                <button
                  type="button"
                  className={`lang-option-btn ${currentLang === "en" ? "lang-option-btn--active" : ""}`}
                  onClick={() => {
                    setCurrentLang("en");
                    setIsLangMenuOpen(false);
                  }}
                >
                  <span className="lang-code-tag">EN</span>
                  <span>English</span>
                </button>
                <button
                  type="button"
                  className={`lang-option-btn ${currentLang === "ja" ? "lang-option-btn--active" : ""}`}
                  onClick={() => {
                    setCurrentLang("ja");
                    setIsLangMenuOpen(false);
                  }}
                >
                  <span className="lang-code-tag">JP</span>
                  <span>日本語</span>
                </button>
              </div>
            )}
          </div>

          {/* Notification Bell */}
          <div className="notif-wrap" ref={notifRef}>
            <button
              type="button"
              className="header-icon-btn"
              title={t.notifications}
              onClick={() => setIsNotifOpen(!isNotifOpen)}
            >
              {unreadCount > 0 && <span className="notif-badge-count">{unreadCount}</span>}
              <BellIcon />
            </button>

            {isNotifOpen && (
              <div className="notif-popover-card">
                <div className="notif-popover-header">
                  <h4 className="notif-popover-title">{t.notifications}</h4>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      className="btn-mark-read-all"
                      onClick={handleMarkAllRead}
                    >
                      <CheckAllIcon />
                      <span>{t.markAllRead}</span>
                    </button>
                  )}
                </div>

                <ul className="notif-list">
                  {notifications.length === 0 ? (
                    <li style={{ padding: "16px", textAlign: "center", color: "#64748b", fontSize: "12px" }}>
                      {t.noNotifications}
                    </li>
                  ) : (
                    notifications.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={`notif-item-btn ${!item.read ? "notif-item-btn--unread" : ""}`}
                          onClick={() => handleOpenNotification(item)}
                        >
                          {!item.read && <span className="notif-dot-unread" />}
                          <div className="notif-item-body">
                            <span className="notif-item-title">{notifText(item, "title")}</span>
                            <span className="notif-item-content">{notifText(item, "content")}</span>
                            <div className="notif-item-meta">
                              <span className="notif-category-pill">{trData(item.category, currentLang)}</span>
                              <span>{trData(item.time, currentLang)}</span>
                            </div>
                          </div>
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            )}
          </div>

          <div className="header-divider-v" />

          {/* User Profile Trigger */}
          <div className="user-trigger-wrap" ref={userMenuRef}>
            <button
              type="button"
              className="user-trigger-btn"
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            >
              <BlackUserAvatar size={30} />
              <div className="user-text-col">
                <span className="user-display-name">{trData(user.fullName, currentLang) || "Name"}</span>
                <span className="user-display-sub">{user.code || "NumberID"}</span>
              </div>
              <ChevronDownIcon />
            </button>

            {isUserMenuOpen && (
              <div className="user-dropdown-card">
                <div className="dropdown-user-header">
                  <BlackUserAvatar size={38} />
                  <div className="dropdown-user-info">
                    <span className="dropdown-user-name">{trData(user.fullName, currentLang) || "Name"}</span>
                    <span className="dropdown-user-email">
                      {user.email || (user.code ? `${user.code}@vju.ac.vn` : "NumberID@vju.ac.vn")}
                    </span>
                    <span className="dropdown-user-role">{roleLabel}</span>
                  </div>
                </div>

                <div className="dropdown-status-row">
                  <span className="dropdown-status-dot" />
                  <span>{t.activeStatus}</span>
                </div>

                <div className="dropdown-divider" />

                <div className="dropdown-menu-list">
                  <button
                    type="button"
                    className="dropdown-menu-item"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      setIsProfileModalOpen(true);
                    }}
                  >
                    <AccountNavIcon style={{ width: 15, height: 15 }} />
                    <span>{t.userProfile}</span>
                  </button>

                  <button
                    type="button"
                    className="dropdown-menu-item"
                    onClick={openChangePasswordModal}
                  >
                    <LockIcon />
                    <span>{t.changePassword}</span>
                  </button>

                  <div className="dropdown-divider" />

                  <button
                    type="button"
                    className="dropdown-menu-item dropdown-menu-item--logout"
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      setIsLogoutConfirmOpen(true);
                    }}
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    <span>{t.logout}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* BỐ CỤC 2 CỘT */}
      <div className="figma-layout-body">
        <aside
          className={`figma-sidebar ${
            isSidebarCollapsed ? "figma-sidebar--collapsed" : "figma-sidebar--expanded"
          }`}
          aria-label={t.sidebarAriaLabel}
        >
          <ul className="sidebar-nav-list">
            {SIDEBAR_ITEMS.map((item) => {
              const isActive = currentView === item.id;
              return (
                <li key={item.id} className="sidebar-nav-item">
                  <button
                    type="button"
                    className={`sidebar-nav-btn ${isActive ? "sidebar-nav-btn--active" : ""}`}
                    onClick={() => setCurrentView(item.id)}
                    aria-current={isActive ? "page" : undefined}
                  >
                    <span className="sidebar-nav-icon">{item.icon(isActive)}</span>
                    <span className="sidebar-nav-text">{item.label}</span>
                  </button>
                  {isSidebarCollapsed && (
                    <span className="sidebar-tooltip">{item.label}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </aside>

        <main className="figma-screen-content">
          <div className="figma-interactive-layer">
            {/* 1. TRANG CHỦ */}
            {currentView === "home" && <div className="home-canvas-view" />}

            {/* 2. ĐỔI MẬT KHẨU */}
            {currentView === "change-password" && (
              <div className="change-password-view">
                <div className="password-card-box">
                  <h2 className="password-card-title">{t.changePassword}</h2>

                  <form className="password-form" onSubmit={handlePasswordSubmit}>
                    <label className="field">
                      <span className="field-label">
                        {t.passwordOld}<span className="field-label--req">*</span>
                      </span>
                      <span className="field-box">
                        <LockIcon />
                        <input
                          className="field-input"
                          type={showOldPass ? "text" : "password"}
                          placeholder={t.passwordOldPlaceholder}
                          value={oldPassword}
                          onChange={(e) => setOldPassword(e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          className="field-toggle"
                          onClick={() => setShowOldPass(!showOldPass)}
                        >
                          {showOldPass ? <EyeOffIcon /> : <EyeIcon />}
                        </button>
                      </span>
                    </label>

                    <label className="field">
                      <span className="field-label">
                        {t.passwordNew}<span className="field-label--req">*</span>
                      </span>
                      <span className="field-box">
                        <LockIcon />
                        <input
                          className="field-input"
                          type={showNewPass ? "text" : "password"}
                          placeholder={t.passwordNewPlaceholder}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          className="field-toggle"
                          onClick={() => setShowNewPass(!showNewPass)}
                        >
                          {showNewPass ? <EyeOffIcon /> : <EyeIcon />}
                        </button>
                      </span>
                    </label>

                    <label className="field">
                      <span className="field-label">
                        {t.passwordConfirm} <span className="field-label--req">*</span>
                      </span>
                      <span className="field-box">
                        <LockIcon />
                        <input
                          className="field-input"
                          type={showConfirmPass ? "text" : "password"}
                          placeholder={t.passwordConfirmPlaceholder}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          className="field-toggle"
                          onClick={() => setShowConfirmPass(!showConfirmPass)}
                        >
                          {showConfirmPass ? <EyeOffIcon /> : <EyeIcon />}
                        </button>
                      </span>
                    </label>

                    <button type="submit" className="password-submit-btn">
                      {t.passwordSaveBtn}
                    </button>
                  </form>
                </div>

                {isPasswordConfirmOpen && (
                  <div
                    className="confirm-dialog-backdrop"
                    onClick={() => setIsPasswordConfirmOpen(false)}
                  >
                    <div
                      className="confirm-dialog-card"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <h4 className="confirm-dialog-title">{t.changePassword}?</h4>
                      <div className="confirm-dialog-actions">
                        <button
                          type="button"
                          className="btn-dialog-cancel"
                          onClick={() => setIsPasswordConfirmOpen(false)}
                        >
                          {t.cancel}
                        </button>
                        <button
                          type="button"
                          className="btn-dialog-ok"
                          onClick={handleConfirmPasswordChange}
                        >
                          {t.save}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 3. TỔNG QUAN KHOA HỌC CÔNG NGHỆ */}
            {currentView === "overview" && (
              <TableList<OverviewTask>
                breadcrumbLabel={t.nav.overview}
                title={t.overview.upcomingTasks}
                data={overviewTasksCrud.items}
                searchQuery={overviewSearch}
                onSearchChange={setOverviewSearch}
                searchPlaceholder={t.overview.searchTasks}
                searchPredicate={(task, q) =>
                  task.title.toLowerCase().includes(q) ||
                  trData(task.title, currentLang).toLowerCase().includes(q) ||
                  task.department.toLowerCase().includes(q) ||
                  task.assignee.toLowerCase().includes(q)
                }
                filter={{
                  value: overviewStatusFilter,
                  onChange: setOverviewStatusFilter,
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
                selectedItem={selectedOverviewTask}
                onSelectItem={setSelectedOverviewTask}
                topSlot={
                  <div style={{ marginBottom: 22 }}>
                    <div style={{ display: "flex", gap: "10px", marginBottom: "16px", flexWrap: "wrap" }}>
                      <select className="select-filter-dropdown" defaultValue="2025-2026">
                        <option value="2025-2026">{t.overview.academicYear}: 2025–2026</option>
                        <option value="2024-2025">{t.overview.academicYear}: 2024–2025</option>
                      </select>
                      <select className="select-filter-dropdown" defaultValue="all">
                        <option value="all">{t.overview.allUnits}</option>
                        <option value="cntt">{t.overview.unitIT}</option>
                        <option value="mt">{t.overview.unitEnv}</option>
                      </select>
                    </div>

                    <div className="overview-kpi-row">
                      <div className="kpi-stat-card">
                        <div className="kpi-stat-label">{t.overview.kpiTopics}</div>
                        <div className="kpi-stat-number">{44 + facultyTopicsCrud.items.length}</div>
                        <span className="kpi-stat-sub">
                          {44 + facultyTopicsCrud.items.length} {t.overview.kpiTopicsSub}
                        </span>
                      </div>

                      <div className="kpi-stat-card">
                        <div className="kpi-stat-label">{t.overview.kpiPubs}</div>
                        <div className="kpi-stat-number">{126 + publicationsCrud.items.length}</div>
                        <span className="kpi-stat-sub">86 {t.overview.kpiPubsSub}</span>
                      </div>

                      <div className="kpi-stat-card">
                        <div className="kpi-stat-label">{t.overview.kpiAdvising}</div>
                        <div className="kpi-stat-number">
                          {88 + masterCrud.items.length + bachelorCrud.items.length + phdCrud.items.length}
                        </div>
                        <span className="kpi-stat-sub">{t.overview.kpiAdvisingSub}</span>
                      </div>

                      <div className="kpi-stat-card">
                        <div className="kpi-stat-label">{t.overview.kpiConferences}</div>
                        <div className="kpi-stat-number">{10 + conferencesCrud.items.length}</div>
                        <span className="kpi-stat-sub">4 {t.overview.kpiConferencesSub}</span>
                      </div>
                    </div>

                    <div className="overview-charts-grid" style={{ marginTop: "18px" }}>
                      <div className="overview-chart-card">
                        <div className="chart-header">
                          <h3 className="chart-title">{t.overview.chartDistTitle}</h3>
                          <span style={{ fontSize: 11, color: "#64748b" }}>
                            {44 + facultyTopicsCrud.items.length} {t.overview.kpiTopicsSub}
                          </span>
                        </div>
                        <div className="field-dist-list">
                          <div className="field-dist-item">
                            <div className="field-dist-labels">
                              <span>{t.overview.fieldTech}</span>
                              <span>18</span>
                            </div>
                            <div className="field-dist-track"><div className="field-dist-bar" style={{ width: "39%" }} /></div>
                          </div>
                          <div className="field-dist-item">
                            <div className="field-dist-labels">
                              <span>{t.overview.fieldEnv}</span>
                              <span>12</span>
                            </div>
                            <div className="field-dist-track"><div className="field-dist-bar" style={{ width: "26%" }} /></div>
                          </div>
                          <div className="field-dist-item">
                            <div className="field-dist-labels">
                              <span>{t.overview.fieldEcon}</span>
                              <span>9</span>
                            </div>
                            <div className="field-dist-track"><div className="field-dist-bar" style={{ width: "20%" }} /></div>
                          </div>
                          <div className="field-dist-item">
                            <div className="field-dist-labels">
                              <span>{t.overview.fieldSocial}</span>
                              <span>7</span>
                            </div>
                            <div className="field-dist-track"><div className="field-dist-bar" style={{ width: "15%" }} /></div>
                          </div>
                        </div>
                      </div>

                      <div className="overview-chart-card">
                        <div className="chart-header">
                          <h3 className="chart-title">{t.overview.chartPubTitle}</h3>
                          <div className="chart-legend">
                            <div>
                              <span className="legend-dot" style={{ background: "#7a1a2a" }} />
                              <span>{t.overview.international}</span>
                            </div>
                            <div>
                              <span className="legend-dot" style={{ background: "#cbd5e1" }} />
                              <span>{t.overview.domestic}</span>
                            </div>
                          </div>
                        </div>
                        <div className="bars-container">
                          {[
                            { label: t.overview.sem1_2324, h1: 75, h2: 30 },
                            { label: t.overview.sem2_2324, h1: 85, h2: 35 },
                            { label: t.overview.sem1_2425, h1: 100, h2: 50 },
                            { label: t.overview.sem2_2425, h1: 115, h2: 55 },
                          ].map((bar, i) => (
                            <div key={i} className="chart-bar-group">
                              <div className="bars-pair">
                                <div className="bar-col" style={{ height: `${bar.h1}px`, backgroundColor: "#7a1a2a" }} title={`${t.overview.international}: ${bar.h1}`} />
                                <div className="bar-col" style={{ height: `${bar.h2}px`, backgroundColor: "#cbd5e1" }} title={`${t.overview.domestic}: ${bar.h2}`} />
                              </div>
                              <span className="bar-label">{bar.label}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                }
                columns={[
                  { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (task) => task.stt },
                  { key: "title", header: t.overview.colTaskName, render: (task, sel) => <strong style={{ color: sel ? "#BE123C" : "inherit" }}>{trData(task.title, currentLang)}</strong> },
                  { key: "department", header: t.overview.colModule, render: (task) => trData(task.department, currentLang) },
                  { key: "assignee", header: t.overview.colAssignee, render: (task) => trData(task.assignee, currentLang) },
                  { key: "deadline", header: t.overview.colDeadline, render: (task) => task.deadline },
                  {
                    key: "status",
                    header: t.overview.colStatus,
                    render: (task) => (
                      <span className={`badge-tag-status ${task.status === "need_supplement" ? "badge-tag-status--danger" : task.status === "done" ? "badge-tag-status--success" : "badge-tag-status--warning"}`}>
                        {getOverviewStatusText(task.status)}
                      </span>
                    ),
                  },
                ]}
                detailTitle={(task) => trData(task.title, currentLang)}
                detailFields={[
                  { label: t.overview.colTaskName, value: (task) => trData(task.title, currentLang) },
                  { label: t.overview.colModule, value: (task) => trData(task.department, currentLang) },
                  { label: t.overview.colAssignee, value: (task) => trData(task.assignee, currentLang) },
                  { label: t.overview.colDeadline, value: (task) => task.deadline },
                  { label: t.overview.colStatus, value: (task) => getOverviewStatusText(task.status), highlight: true },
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
                      { name: "deadline", label: t.overview.colDeadline, tab: "t3", type: "date", required: true, placeholder: "30/12/2025" },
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
                      const payload = { ...vals, status, statusText: getOverviewStatusText(status) } as Omit<OverviewTask, "stt">;
                      if (stt) {
                        overviewTasksCrud.updateItem(stt, payload);
                        setSelectedOverviewTask((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      } else {
                        const created = overviewTasksCrud.addItem(payload);
                        setSelectedOverviewTask(created);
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
                      { name: "deadline", label: t.overview.colDeadline, tab: "t3", type: "date", required: true },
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
                      const payload = { ...vals, status, statusText: getOverviewStatusText(status) } as Partial<OverviewTask>;
                      if (stt) {
                        overviewTasksCrud.updateItem(stt, payload);
                        setSelectedOverviewTask((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      }
                    },
                  })
                }
                onDelete={(task) =>
                  setDeleteConfirm({
                    itemLabel: trData(task.title, currentLang),
                    onConfirm: () => {
                      overviewTasksCrud.deleteItem(task.stt);
                      if (selectedOverviewTask?.stt === task.stt) setSelectedOverviewTask(null);
                      setDeleteConfirm(null);
                      showToast(t.crud.deletedSuccess);
                    },
                  })
                }
                t={t}
              />
            )}

            {/* 4. DANH SÁCH HỌC PHẦN */}
            {currentView === "courses" && (
              <TableList<CourseRow>
                breadcrumbLabel={t.nav.courses}
                title={t.nav.courses}
                data={coursesCrud.items}
                searchQuery={courseSearch}
                onSearchChange={setCourseSearch}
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
                canCreate={perm("courses").create}
                canEdit={perm("courses").edit}
                canDelete={perm("courses").delete}
                selectedItem={selectedCourse}
                onSelectItem={setSelectedCourse}
                columns={[
                  { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (c) => c.stt },
                  { key: "name", header: t.courses.fieldName, render: (c, sel) => <strong style={{ color: sel ? "#BE123C" : "inherit" }}>{trData(c.name, currentLang)}</strong> },
                  { key: "code", header: t.courses.colCode, render: (c) => c.code || "—" },
                  { key: "level", header: t.courses.colLevel, render: (c) => trData(c.level || "Thạc sĩ", currentLang) },
                  { key: "program", header: t.courses.colProgram, render: (c) => trData(c.program || "Khoa học máy tính", currentLang) },
                  { key: "lecturer", header: t.courses.colLecturer, render: (c) => trData(c.lecturer, currentLang) || "—" },
                ]}
                detailTitle={(c) => `${c.code || c.stt} - ${trData(c.name, currentLang)}`}
                detailFields={[
                  { label: t.courses.fieldCode, value: (c) => c.code || "—" },
                  { label: t.courses.fieldName, value: (c) => trData(c.name, currentLang) },
                  { label: t.courses.fieldLevel, value: (c) => trData(c.level || "Thạc sĩ", currentLang) },
                  { label: t.courses.fieldProgram, value: (c) => trData(c.program || "—", currentLang) },
                  { label: t.courses.fieldCredits, value: (c) => c.credits ?? 3 },
                  { label: t.courses.fieldAcademicYear, value: (c) => c.academicYear || "2025-2026" },
                  { label: t.courses.fieldLecturer, value: (c) => trData(c.lecturer, currentLang) || "—" },
                  { label: t.courses.fieldLanguage, value: (c) => trData(c.language || "Tiếng Anh", currentLang) },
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
                      { name: "academicYear", label: t.courses.fieldAcademicYear, tab: "t1", placeholder: "2025-2026" },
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
                      { name: "startDate", label: t.courses.fieldStartDate, tab: "t3", type: "date", required: true },
                      { name: "endDate", label: t.courses.fieldEndDate, tab: "t3", type: "date", required: true },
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
                        coursesCrud.updateItem(stt, vals);
                        setSelectedCourse((prev) => (prev?.stt === stt ? { ...prev, ...vals } : prev));
                        showToast(t.crud.updatedSuccess);
                      } else {
                        const created = coursesCrud.addItem(vals as Omit<CourseRow, "stt">);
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
                      { name: "startDate", label: t.courses.fieldStartDate, tab: "t3", type: "date", required: true },
                      { name: "endDate", label: t.courses.fieldEndDate, tab: "t3", type: "date", required: true },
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
                        coursesCrud.updateItem(stt, vals);
                        setSelectedCourse((prev) => (prev?.stt === stt ? { ...prev, ...vals } : prev));
                        showToast(t.crud.updatedSuccess);
                      }
                    },
                  })
                }
                onDelete={(c) =>
                  setDeleteConfirm({
                    itemLabel: trData(c.name, currentLang),
                    onConfirm: () => {
                      coursesCrud.deleteItem(c.stt);
                      if (selectedCourse?.stt === c.stt) setSelectedCourse(null);
                      setDeleteConfirm(null);
                      showToast(t.crud.deletedSuccess);
                    },
                  })
                }
                t={t}
              />
            )}

            {/* 5. BÁO CÁO SÁCH VĂN BẰNG */}
            {currentView === "publications" && (
              <TableList<PublicationRecord>
                breadcrumbLabel={t.nav.publications}
                title={t.publications.listTitle}
                data={publicationsCrud.items}
                searchQuery={pubSearch}
                onSearchChange={setPubSearch}
                searchPlaceholder={t.publications.searchPlaceholder}
                searchPredicate={(p, q) =>
                  p.title.toLowerCase().includes(q) ||
                  trData(p.title, currentLang).toLowerCase().includes(q) ||
                  p.authors.toLowerCase().includes(q) ||
                  p.issn.toLowerCase().includes(q)
                }
                filter={{
                  value: pubTypeFilter,
                  onChange: setPubTypeFilter,
                  options: [
                    { value: "all", label: t.publications.allJournalTypes },
                    { value: "Tạp chí quốc tế", label: trData("Tạp chí quốc tế", currentLang) },
                    { value: "Hội thảo quốc tế", label: trData("Hội thảo quốc tế", currentLang) },
                  ],
                  predicate: (p, f) => p.journalType === f,
                }}
                canCreate={perm("publications").create}
                canEdit={perm("publications").edit}
                canDelete={perm("publications").delete}
                selectedItem={selectedPub}
                onSelectItem={setSelectedPub}
                columns={[
                  { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (p) => p.stt },
                  { key: "title", header: t.publications.colTitle, render: (p, sel) => <strong style={{ color: sel ? "#BE123C" : "inherit" }}>{trData(p.title, currentLang)}</strong>, csvValue: (p) => trData(p.title, currentLang) },
                  { key: "authorsCount", header: t.publications.colAuthorsCount, render: (p) => String(p.authorsCount).padStart(2, "0") },
                  { key: "journalType", header: t.publications.colJournalType, render: (p) => trData(p.journalType, currentLang), csvValue: (p) => trData(p.journalType, currentLang) },
                  { key: "publishDate", header: t.publications.colPublishDate, render: (p) => p.publishDate },
                  { key: "semesterYear", header: t.publications.colSemester, render: (p) => trData(p.semesterYear, currentLang), csvValue: (p) => trData(p.semesterYear, currentLang) },
                  {
                    key: "evidenceCode",
                    header: t.publications.colEvidence,
                    render: (p) => (
                      <span className={`badge-tag-status ${p.evidenceCode === "updated" ? "badge-tag-status--success" : "badge-tag-status--danger"}`}>
                        {p.evidenceCode === "updated" ? t.statuses.updated : t.statuses.need_supplement}
                      </span>
                    ),
                    csvValue: (p) => (p.evidenceCode === "updated" ? t.statuses.updated : t.statuses.need_supplement),
                  },
                ]}
                detailTitle={(p) => trData(p.title, currentLang)}
                detailFields={[
                  { label: t.crud.stt, value: (p) => p.stt },
                  { label: t.publications.colAuthorsCount, value: (p) => p.authorsCount },
                  { label: t.publications.colJournalType, value: (p) => trData(p.journalType, currentLang) },
                  { label: t.publications.colJournalName, value: (p) => p.journalName },
                  { label: t.publications.colPublishDate, value: (p) => p.publishDate },
                  { label: t.publications.colSemester, value: (p) => trData(p.semesterYear, currentLang) },
                  { label: t.publications.colProofFile, value: (p) => trData(p.proofFile, currentLang), highlight: true },
                  { label: t.publications.colIssn, value: (p) => p.issn },
                  { label: t.publications.colVolPage, value: (p) => trData(p.volumeIssuePage, currentLang) },
                  { label: t.publications.colBudget, value: (p) => trData(p.budget, currentLang) },
                  { label: t.publications.colLanguage, value: (p) => trData(p.language, currentLang) },
                  { label: t.publications.colTopic, value: (p) => trData(p.topic, currentLang) },
                  { label: t.publications.colGroup, value: (p) => trData(p.researchGroup, currentLang) },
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
                    },
                    fields: [
                      { name: "title", label: t.publications.colTitle, tab: "t1", required: true },
                      { name: "authors", label: t.publications.colAuthors, tab: "t1", required: true },
                      { name: "authorsCount", label: t.publications.colAuthorsCount, tab: "t1", type: "number", required: true },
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
                      { name: "publishDate", label: t.publications.colPublishDate, tab: "t3", type: "date", required: true, placeholder: "15/09/2025" },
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
                        evidenceCodeText: code === "updated" ? t.statuses.updated : t.statuses.need_supplement,
                      } as Omit<PublicationRecord, "stt">;
                      if (stt) {
                        publicationsCrud.updateItem(stt, payload);
                        setSelectedPub((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      } else {
                        const created = publicationsCrud.addItem(payload);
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
                      { name: "authorsCount", label: t.publications.colAuthorsCount, tab: "t1", type: "number", required: true },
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
                      { name: "publishDate", label: t.publications.colPublishDate, tab: "t2", type: "date", required: true },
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
                        evidenceCodeText: code === "updated" ? t.statuses.updated : t.statuses.need_supplement,
                      } as Partial<PublicationRecord>;
                      if (stt) {
                        publicationsCrud.updateItem(stt, payload);
                        setSelectedPub((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      }
                    },
                  })
                }
                onDelete={(p) =>
                  setDeleteConfirm({
                    itemLabel: trData(p.title, currentLang),
                    onConfirm: () => {
                      publicationsCrud.deleteItem(p.stt);
                      if (selectedPub?.stt === p.stt) setSelectedPub(null);
                      setDeleteConfirm(null);
                      showToast(t.crud.deletedSuccess);
                    },
                  })
                }
                showApproval
                canApprove={user.role === "admin"}
                onApprove={(p) => approveRecord(p, publicationsCrud, setSelectedPub, p.title, "publications")}
                onRequestSupplement={(p) => openSupplementRequest(p, publicationsCrud, setSelectedPub, p.title, "publications")}
                csvFileName={t.publications.listTitle}
                lang={currentLang}
                t={t}
              />
            )}

            {/* 6. HƯỚNG DẪN CAO HỌC */}
            {currentView === "master-guide" && (
              <TableList<MasterThesisRecord>
                breadcrumbLabel={t.nav.masterGuide}
                title={t.masterGuide.listTitle}
                data={masterCrud.items}
                searchQuery={masterSearch}
                onSearchChange={setMasterSearch}
                searchPlaceholder={t.masterGuide.searchPlaceholder}
                searchPredicate={(m, q) =>
                  m.studentName.toLowerCase().includes(q) ||
                  m.thesisName.toLowerCase().includes(q) ||
                  trData(m.thesisName, currentLang).toLowerCase().includes(q) ||
                  m.supervisor.toLowerCase().includes(q)
                }
                filter={{
                  value: masterStatusFilter,
                  onChange: setMasterStatusFilter,
                  options: [
                    { value: "all", label: `${t.masterGuide.colStatus}: ${t.crud.all}` },
                    { value: "doing", label: t.statuses.doing },
                    { value: "pending_defense", label: t.statuses.pending_defense },
                    { value: "defended", label: t.statuses.defended },
                  ],
                  predicate: (m, f) => m.status === f,
                }}
                canCreate={perm("master-guide").create}
                canEdit={perm("master-guide").edit}
                canDelete={perm("master-guide").delete}
                selectedItem={selectedMaster}
                onSelectItem={setSelectedMaster}
                columns={[
                  { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (m) => m.stt },
                  { key: "studentName", header: t.masterGuide.colStudent, render: (m, sel) => <strong style={{ color: sel ? "#BE123C" : "inherit" }}>{m.studentName}</strong> },
                  { key: "thesisName", header: t.masterGuide.colThesis, render: (m) => trData(m.thesisName, currentLang), csvValue: (m) => trData(m.thesisName, currentLang) },
                  { key: "classCohort", header: t.masterGuide.colCohort, render: (m) => m.classCohort },
                  {
                    key: "status",
                    header: t.masterGuide.colStatus,
                    render: (m) => (
                      <span className={`badge-tag-status ${m.status === "defended" ? "badge-tag-status--success" : m.status === "doing" ? "badge-tag-status--warning" : "badge-tag-status--danger"}`}>
                        {getMasterStatusText(m.status)}
                      </span>
                    ),
                    csvValue: (m) => getMasterStatusText(m.status),
                  },
                  { key: "defenseDate", header: t.masterGuide.colDefenseDate, render: (m) => trData(m.defenseDate, currentLang), csvValue: (m) => trData(m.defenseDate, currentLang) },
                  { key: "supervisor", header: t.masterGuide.colSupervisor, render: (m) => trData(m.supervisor, currentLang), csvValue: (m) => trData(m.supervisor, currentLang) },
                ]}
                detailTitle={(m) => `${m.studentName} - ${t.masterGuide.detailSuffix}`}
                detailFields={[
                  { label: t.masterGuide.colStudent, value: (m) => m.studentName },
                  { label: t.masterGuide.colThesis, value: (m) => trData(m.thesisName, currentLang) },
                  { label: t.masterGuide.colCohort, value: (m) => m.classCohort },
                  { label: t.masterGuide.colDegreeProgram, value: (m) => `${trData(m.degree, currentLang)} - ${trData(m.program, currentLang)}` },
                  { label: t.masterGuide.colStatus, value: (m) => getMasterStatusText(m.status), highlight: true },
                  { label: t.masterGuide.colDefenseDate, value: (m) => trData(m.defenseDate, currentLang) },
                  { label: t.masterGuide.colSupervisor, value: (m) => trData(m.supervisor, currentLang) },
                  { label: t.masterGuide.colNotes, value: (m) => trData(m.notes, currentLang) },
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
                    initialValues: { degree: "Thạc sĩ", status: "doing", language: "Tiếng Anh" },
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
                        masterCrud.updateItem(stt, payload);
                        setSelectedMaster((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      } else {
                        const created = masterCrud.addItem(payload);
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
                      const payload = { ...vals, status, statusText: getMasterStatusText(status) } as Partial<MasterThesisRecord>;
                      if (stt) {
                        masterCrud.updateItem(stt, payload);
                        setSelectedMaster((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      }
                    },
                  })
                }
                onDelete={(m) =>
                  setDeleteConfirm({
                    itemLabel: `${m.studentName} - ${trData(m.thesisName, currentLang)}`,
                    onConfirm: () => {
                      masterCrud.deleteItem(m.stt);
                      if (selectedMaster?.stt === m.stt) setSelectedMaster(null);
                      setDeleteConfirm(null);
                      showToast(t.crud.deletedSuccess);
                    },
                  })
                }
                showApproval
                canApprove={user.role === "admin"}
                onApprove={(m) => approveRecord(m, masterCrud, setSelectedMaster, m.thesisName, "master-guide")}
                onRequestSupplement={(m) => openSupplementRequest(m, masterCrud, setSelectedMaster, m.thesisName, "master-guide")}
                csvFileName={t.masterGuide.listTitle}
                lang={currentLang}
                t={t}
              />
            )}

            {/* 7. HƯỚNG DẪN ĐẠI HỌC */}
            {currentView === "bachelor-guide" && (
              <TableList<BachelorThesisRecord>
                breadcrumbLabel={t.nav.bachelorGuide}
                title={t.bachelorGuide.listTitle}
                data={bachelorCrud.items}
                searchQuery={bachelorSearch}
                onSearchChange={setBachelorSearch}
                searchPlaceholder={t.bachelorGuide.searchPlaceholder}
                searchPredicate={(b, q) =>
                  b.studentName.toLowerCase().includes(q) ||
                  b.capstoneName.toLowerCase().includes(q) ||
                  trData(b.capstoneName, currentLang).toLowerCase().includes(q) ||
                  b.supervisor.toLowerCase().includes(q)
                }
                filter={{
                  value: bachelorStatusFilter,
                  onChange: setBachelorStatusFilter,
                  options: [
                    { value: "all", label: `${t.bachelorGuide.colStatus}: ${t.crud.all}` },
                    { value: "doing", label: t.statuses.doing },
                    { value: "defended", label: t.statuses.defended },
                  ],
                  predicate: (b, f) => b.status === f,
                }}
                canCreate={perm("bachelor-guide").create}
                canEdit={perm("bachelor-guide").edit}
                canDelete={perm("bachelor-guide").delete}
                selectedItem={selectedBachelor}
                onSelectItem={setSelectedBachelor}
                columns={[
                  { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (b) => b.stt },
                  { key: "studentName", header: t.bachelorGuide.colStudent, render: (b, sel) => <strong style={{ color: sel ? "#BE123C" : "inherit" }}>{b.studentName}</strong> },
                  { key: "capstoneName", header: t.bachelorGuide.colCapstone, render: (b) => trData(b.capstoneName, currentLang), csvValue: (b) => trData(b.capstoneName, currentLang) },
                  {
                    key: "status",
                    header: t.bachelorGuide.colStatus,
                    render: (b) => (
                      <span className={`badge-tag-status ${b.status === "defended" ? "badge-tag-status--success" : "badge-tag-status--warning"}`}>
                        {getBachelorStatusText(b.status)}
                      </span>
                    ),
                    csvValue: (b) => getBachelorStatusText(b.status),
                  },
                  { key: "classCohort", header: t.bachelorGuide.colCohort, render: (b) => b.classCohort },
                  { key: "assignDate", header: t.bachelorGuide.colAssignDate, render: (b) => b.assignDate },
                  { key: "supervisor", header: t.bachelorGuide.colSupervisor, render: (b) => trData(b.supervisor, currentLang), csvValue: (b) => trData(b.supervisor, currentLang) },
                ]}
                detailTitle={(b) => `${b.studentName} - ${t.bachelorGuide.detailSuffix}`}
                detailFields={[
                  { label: t.bachelorGuide.colStudent, value: (b) => b.studentName },
                  { label: t.bachelorGuide.colCapstone, value: (b) => trData(b.capstoneName, currentLang) },
                  { label: t.bachelorGuide.colProgress, value: (b) => `${b.progressPercent}%`, highlight: true },
                  { label: t.bachelorGuide.colAssignDate, value: (b) => b.assignDate },
                  { label: t.bachelorGuide.colExpectedEnd, value: (b) => b.expectedEndDate },
                  { label: t.bachelorGuide.colSupervisor, value: (b) => trData(b.supervisor, currentLang) },
                  { label: t.bachelorGuide.colNotes, value: (b) => trData(b.notes, currentLang) },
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
                    initialValues: { status: "doing", progressPercent: 25, language: "Tiếng Việt" },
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
                        bachelorCrud.updateItem(stt, payload);
                        setSelectedBachelor((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      } else {
                        const created = bachelorCrud.addItem(payload);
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
                      const payload = { ...vals, status, statusText: getBachelorStatusText(status) } as Partial<BachelorThesisRecord>;
                      if (stt) {
                        bachelorCrud.updateItem(stt, payload);
                        setSelectedBachelor((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      }
                    },
                  })
                }
                onDelete={(b) =>
                  setDeleteConfirm({
                    itemLabel: `${b.studentName} - ${trData(b.capstoneName, currentLang)}`,
                    onConfirm: () => {
                      bachelorCrud.deleteItem(b.stt);
                      if (selectedBachelor?.stt === b.stt) setSelectedBachelor(null);
                      setDeleteConfirm(null);
                      showToast(t.crud.deletedSuccess);
                    },
                  })
                }
                showApproval
                canApprove={user.role === "admin"}
                onApprove={(b) => approveRecord(b, bachelorCrud, setSelectedBachelor, b.capstoneName, "bachelor-guide")}
                onRequestSupplement={(b) => openSupplementRequest(b, bachelorCrud, setSelectedBachelor, b.capstoneName, "bachelor-guide")}
                csvFileName={t.bachelorGuide.listTitle}
                lang={currentLang}
                t={t}
              />
            )}

            {/* 8. NGHIÊN CỨU KHOA HỌC SINH VIÊN */}
            {currentView === "student-research" && (
              <TableList<StudentResearchRecord>
                breadcrumbLabel={t.nav.studentResearch}
                title={t.studentResearch.listTitle}
                data={visibleStudentResearch}
                searchQuery={researchSearch}
                onSearchChange={setResearchSearch}
                searchPlaceholder={t.studentResearch.searchPlaceholder}
                searchPredicate={(r, q) =>
                  r.topicName.toLowerCase().includes(q) ||
                  trData(r.topicName, currentLang).toLowerCase().includes(q) ||
                  r.students.toLowerCase().includes(q) ||
                  r.supervisor.toLowerCase().includes(q)
                }
                filter={{
                  value: researchStatusFilter,
                  onChange: setResearchStatusFilter,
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
                  { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (r) => r.stt },
                  { key: "topicName", header: t.studentResearch.colTopic, render: (r, sel) => <strong style={{ color: sel ? "#BE123C" : "inherit" }}>{trData(r.topicName, currentLang)}</strong>, csvValue: (r) => trData(r.topicName, currentLang) },
                  { key: "level", header: t.studentResearch.colLevel, render: (r) => trData(r.level, currentLang), csvValue: (r) => trData(r.level, currentLang) },
                  {
                    key: "status",
                    header: t.studentResearch.colStatus,
                    render: (r) => (
                      <span className={`badge-tag-status ${r.status === "done" ? "badge-tag-status--success" : r.status === "doing" ? "badge-tag-status--warning" : "badge-tag-status--danger"}`}>
                        {getResearchStatusText(r.status)}
                      </span>
                    ),
                    csvValue: (r) => getResearchStatusText(r.status),
                  },
                  { key: "students", header: t.studentResearch.colStudents, render: (r) => r.students },
                  { key: "classCohort", header: t.studentResearch.colCohort, render: (r) => r.classCohort },
                  { key: "supervisor", header: t.studentResearch.colSupervisor, render: (r) => trData(r.supervisor, currentLang), csvValue: (r) => trData(r.supervisor, currentLang) },
                ]}
                detailTitle={(r) => trData(r.topicName, currentLang)}
                detailFields={[
                  { label: t.studentResearch.colTopic, value: (r) => trData(r.topicName, currentLang) },
                  { label: t.studentResearch.colStudents, value: (r) => r.students },
                  { label: t.studentResearch.colCohort, value: (r) => r.classCohort },
                  { label: t.studentResearch.colSupervisor, value: (r) => trData(r.supervisor, currentLang) },
                  { label: t.studentResearch.colDuration, value: (r) => r.startDate },
                  { label: t.studentResearch.colNotes, value: (r) => trData(r.notes, currentLang) },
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
                    initialValues: { level: "Cấp trường", status: "doing", language: "Tiếng Việt" },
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
                        statusText: getResearchStatusText(status),
                      } as Omit<StudentResearchRecord, "stt">;
                      if (stt) {
                        studentResearchCrud.updateItem(stt, payload);
                        setSelectedResearch((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      } else {
                        const created = studentResearchCrud.addItem(payload);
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
                      const payload = { ...vals, status, statusText: getResearchStatusText(status) } as Partial<StudentResearchRecord>;
                      if (stt) {
                        studentResearchCrud.updateItem(stt, payload);
                        setSelectedResearch((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      }
                    },
                  })
                }
                onDelete={(r) =>
                  setDeleteConfirm({
                    itemLabel: trData(r.topicName, currentLang),
                    onConfirm: () => {
                      studentResearchCrud.deleteItem(r.stt);
                      if (selectedResearch?.stt === r.stt) setSelectedResearch(null);
                      setDeleteConfirm(null);
                      showToast(t.crud.deletedSuccess);
                    },
                  })
                }
                showApproval
                canApprove={user.role === "admin"}
                onApprove={(r) => approveRecord(r, studentResearchCrud, setSelectedResearch, r.topicName, "student-research")}
                onRequestSupplement={(r) => openSupplementRequest(r, studentResearchCrud, setSelectedResearch, r.topicName, "student-research")}
                csvFileName={t.studentResearch.listTitle}
                lang={currentLang}
                t={t}
              />
            )}

            {/* 9. ĐỀ TÀI GIẢNG VIÊN */}
            {currentView === "lecturer-topics" && (
              <TableList<FacultyTopicRecord>
                breadcrumbLabel={t.nav.lecturerTopics}
                title={t.lecturerTopics.listTitle}
                data={visibleLecturerTopics}
                searchQuery={topicSearch}
                onSearchChange={setTopicSearch}
                searchPlaceholder={t.lecturerTopics.searchPlaceholder}
                searchPredicate={(top, q) =>
                  top.code.toLowerCase().includes(q) ||
                  top.title.toLowerCase().includes(q) ||
                  trData(top.title, currentLang).toLowerCase().includes(q) ||
                  top.leader.toLowerCase().includes(q)
                }
                filter={{
                  value: topicTypeFilter,
                  onChange: setTopicTypeFilter,
                  options: [
                    { value: "all", label: `${t.lecturerTopics.colTopicType}: ${t.crud.all}` },
                    { value: "Đề tài nghiên cứu cấp cơ sở", label: trData("Đề tài nghiên cứu cấp cơ sở", currentLang) },
                    { value: "Đề tài hợp tác quốc tế", label: trData("Đề tài hợp tác quốc tế", currentLang) },
                  ],
                  predicate: (top, f) => top.topicType === f,
                }}
                canCreate={perm("lecturer-topics").create}
                canEdit={canEditLecturerTopic}
                canDelete={perm("lecturer-topics").delete}
                selectedItem={selectedTopic}
                onSelectItem={setSelectedTopic}
                columns={[
                  { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (top) => top.stt },
                  {
                    key: "codeTitle",
                    header: t.lecturerTopics.colCodeTitle,
                    render: (top) => (
                      <>
                        <span style={{ color: "#BE123C", fontWeight: 700, display: "block", fontSize: 11 }}>{top.code}</span>
                        <strong>{trData(top.title, currentLang)}</strong>
                      </>
                    ),
                    csvValue: (top) => `${top.code} - ${trData(top.title, currentLang)}`,
                  },
                  { key: "leader", header: t.lecturerTopics.colLeader, render: (top) => trData(top.leader, currentLang), csvValue: (top) => trData(top.leader, currentLang) },
                  { key: "unit", header: t.lecturerTopics.colUnit, render: (top) => trData(top.unit, currentLang), csvValue: (top) => trData(top.unit, currentLang) },
                  { key: "duration", header: t.lecturerTopics.colDuration, render: (top) => top.duration },
                  { key: "evaluation", header: t.lecturerTopics.colEvaluation, render: (top) => trData(top.evaluation, currentLang), csvValue: (top) => trData(top.evaluation, currentLang) },
                ]}
                detailTitle={(top) => `${top.code} - ${trData(top.title, currentLang)}`}
                detailFields={[
                  { label: t.lecturerTopics.colCode, value: (top) => top.code },
                  { label: t.lecturerTopics.colLeader, value: (top) => trData(top.leader, currentLang) },
                  { label: t.lecturerTopics.colUnit, value: (top) => trData(top.unit, currentLang) },
                  { label: t.lecturerTopics.colDuration, value: (top) => top.duration },
                  { label: t.lecturerTopics.colMembersCount, value: (top) => top.membersCount },
                  { label: t.lecturerTopics.colMembers, value: (top) => top.members },
                  { label: t.lecturerTopics.colTopicType, value: (top) => trData(top.topicType, currentLang) },
                  { label: t.lecturerTopics.colProofFile, value: (top) => trData(top.proofFile, currentLang), highlight: true },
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
                    initialValues: { membersCount: 3, evaluation: "Chưa xếp loại - Đang thực hiện", topicType: "Đề tài nghiên cứu cấp cơ sở" },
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
                        facultyTopicsCrud.updateItem(stt, payload);
                        setSelectedTopic((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      } else {
                        const created = facultyTopicsCrud.addItem(payload);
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
                        facultyTopicsCrud.updateItem(stt, vals);
                        setSelectedTopic((prev) => (prev?.stt === stt ? { ...prev, ...vals } : prev));
                        showToast(t.crud.updatedSuccess);
                      }
                    },
                  })
                }
                onDelete={(top) =>
                  setDeleteConfirm({
                    itemLabel: `${top.code} - ${trData(top.title, currentLang)}`,
                    onConfirm: () => {
                      facultyTopicsCrud.deleteItem(top.stt);
                      if (selectedTopic?.stt === top.stt) setSelectedTopic(null);
                      setDeleteConfirm(null);
                      showToast(t.crud.deletedSuccess);
                    },
                  })
                }
                showApproval
                canApprove={user.role === "admin"}
                onApprove={(top) => approveRecord(top, facultyTopicsCrud, setSelectedTopic, top.title, "lecturer-topics")}
                onRequestSupplement={(top) => openSupplementRequest(top, facultyTopicsCrud, setSelectedTopic, top.title, "lecturer-topics")}
                csvFileName={t.lecturerTopics.listTitle}
                lang={currentLang}
                t={t}
              />
            )}

            {/* 10. NGHIÊN CỨU SINH */}
            {currentView === "phd" && (
              <TableList<PhdCandidateRecord>
                breadcrumbLabel={t.nav.phd}
                title={t.phd.listTitle}
                data={phdCrud.items}
                searchQuery={phdSearch}
                onSearchChange={setPhdSearch}
                searchPlaceholder={t.phd.searchPlaceholder}
                searchPredicate={(p, q) =>
                  p.candidateName.toLowerCase().includes(q) ||
                  p.thesis.toLowerCase().includes(q) ||
                  trData(p.thesis, currentLang).toLowerCase().includes(q) ||
                  p.supervisor.toLowerCase().includes(q)
                }
                filter={{
                  value: phdStatusFilter,
                  onChange: setPhdStatusFilter,
                  options: [
                    { value: "all", label: `${t.phd.colStatus}: ${t.crud.all}` },
                    { value: "doing", label: t.statuses.researching },
                    { value: "pending_defense", label: t.statuses.pending_defense },
                  ],
                  predicate: (p, f) => p.status === f,
                }}
                canCreate={perm("phd").create}
                canEdit={perm("phd").edit}
                canDelete={perm("phd").delete}
                selectedItem={selectedPhd}
                onSelectItem={setSelectedPhd}
                columns={[
                  { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (p) => p.stt },
                  { key: "candidateName", header: t.phd.colCandidate, render: (p, sel) => <strong style={{ color: sel ? "#BE123C" : "inherit" }}>{p.candidateName}</strong> },
                  { key: "thesis", header: t.phd.colThesis, render: (p) => trData(p.thesis, currentLang), csvValue: (p) => trData(p.thesis, currentLang) },
                  { key: "cohort", header: t.phd.colCohort, render: (p) => p.cohort },
                  {
                    key: "status",
                    header: t.phd.colStatus,
                    render: (p) => (
                      <span className={`badge-tag-status ${p.status === "doing" ? "badge-tag-status--warning" : "badge-tag-status--danger"}`}>
                        {getPhdStatusText(p.status)}
                      </span>
                    ),
                    csvValue: (p) => getPhdStatusText(p.status),
                  },
                  { key: "unit", header: t.phd.colUnit, render: (p) => trData(p.unit, currentLang), csvValue: (p) => trData(p.unit, currentLang) },
                  { key: "supervisor", header: t.phd.colSupervisor, render: (p) => trData(p.supervisor, currentLang), csvValue: (p) => trData(p.supervisor, currentLang) },
                ]}
                detailTitle={(p) => `${p.candidateName} - ${t.phd.detailSuffix}`}
                detailFields={[
                  { label: t.phd.colCandidate, value: (p) => p.candidateName },
                  { label: t.phd.colThesis, value: (p) => trData(p.thesis, currentLang) },
                  { label: t.phd.colCohort, value: (p) => p.cohort },
                  { label: t.phd.colInstitution, value: (p) => trData(p.institution, currentLang) },
                  { label: t.phd.colSupervisor, value: (p) => trData(p.supervisor, currentLang) },
                  { label: t.phd.colNotes, value: (p) => trData(p.notes, currentLang) },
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
                    initialValues: { status: "doing", degree: "Tiến sĩ", institution: "Trường Đại học Việt Nhật" },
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
                      const payload = { ...vals, degree: "Tiến sĩ", status, statusText: getPhdStatusText(status) } as Omit<PhdCandidateRecord, "stt">;
                      if (stt) {
                        phdCrud.updateItem(stt, payload);
                        setSelectedPhd((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      } else {
                        const created = phdCrud.addItem(payload);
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
                      const payload = { ...vals, status, statusText: getPhdStatusText(status) } as Partial<PhdCandidateRecord>;
                      if (stt) {
                        phdCrud.updateItem(stt, payload);
                        setSelectedPhd((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      }
                    },
                  })
                }
                onDelete={(p) =>
                  setDeleteConfirm({
                    itemLabel: p.candidateName,
                    onConfirm: () => {
                      phdCrud.deleteItem(p.stt);
                      if (selectedPhd?.stt === p.stt) setSelectedPhd(null);
                      setDeleteConfirm(null);
                      showToast(t.crud.deletedSuccess);
                    },
                  })
                }
                showApproval
                canApprove={user.role === "admin"}
                onApprove={(p) => approveRecord(p, phdCrud, setSelectedPhd, p.thesis, "phd")}
                onRequestSupplement={(p) => openSupplementRequest(p, phdCrud, setSelectedPhd, p.thesis, "phd")}
                csvFileName={t.phd.listTitle}
                lang={currentLang}
                t={t}
              />
            )}

            {/* 11. THÔNG TIN GIẢNG VIÊN */}
            {currentView === "lecturer-info" && (
              <TableList<FacultyProfileRecord>
                breadcrumbLabel={t.nav.lecturerInfo}
                title={t.lecturerInfo.listTitle}
                data={facultyProfilesCrud.items}
                searchQuery={facultySearch}
                onSearchChange={setFacultySearch}
                searchPlaceholder={t.lecturerInfo.searchPlaceholder}
                searchPredicate={(f, q) =>
                  f.fullName.toLowerCase().includes(q) ||
                  f.title.toLowerCase().includes(q) ||
                  f.englishCert.toLowerCase().includes(q)
                }
                filter={{
                  value: facultyTitleFilter,
                  onChange: setFacultyTitleFilter,
                  options: [
                    { value: "all", label: `${t.lecturerInfo.colTitle}: ${t.crud.all}` },
                    { value: "Phó giáo sư", label: trData("Phó giáo sư", currentLang) },
                    { value: "Tiến sĩ", label: trData("Tiến sĩ", currentLang) },
                  ],
                  predicate: (f, val) => f.title === val,
                }}
                canCreate={perm("lecturer-info").create}
                canEdit={perm("lecturer-info").edit}
                canDelete={perm("lecturer-info").delete}
                selectedItem={selectedFaculty}
                onSelectItem={setSelectedFaculty}
                columns={[
                  { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (f) => f.stt },
                  { key: "fullName", header: t.lecturerInfo.colName, render: (f, sel) => <strong style={{ color: sel ? "#BE123C" : "inherit" }}>{trData(f.fullName, currentLang)}</strong> },
                  { key: "englishCert", header: t.lecturerInfo.colEnglishCert, render: (f) => trData(f.englishCert, currentLang) },
                  { key: "itCert", header: t.lecturerInfo.colItCert, render: (f) => trData(f.itCert, currentLang) },
                  { key: "leadBooks", header: t.lecturerInfo.colLeadBooks, render: (f) => f.leadBooks },
                  { key: "coBooks", header: t.lecturerInfo.colCoBooks, render: (f) => f.coBooks },
                ]}
                detailTitle={(f) => `${trData(f.fullName, currentLang)} - ${t.lecturerInfo.detailSuffix}`}
                detailFields={[
                  { label: t.lecturerInfo.colName, value: (f) => trData(f.fullName, currentLang) },
                  { label: t.lecturerInfo.colTitle, value: (f) => trData(f.title, currentLang) },
                  { label: t.lecturerInfo.colPhdAdvisees, value: (f) => f.phdAdvisees },
                  { label: t.lecturerInfo.colBachelorAdvisees, value: (f) => f.bachelorAdvisees },
                  { label: t.lecturerInfo.colProjectsLed, value: (f) => f.projectsLed },
                  { label: t.lecturerInfo.colPassport, value: (f) => trData(f.passport, currentLang) },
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
                    initialValues: { title: "Tiến sĩ", leadBooks: 0, coBooks: 0, phdAdvisees: 0, bachelorAdvisees: 0, projectsLed: 0 },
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
                        facultyProfilesCrud.updateItem(stt, vals);
                        setSelectedFaculty((prev) => (prev?.stt === stt ? { ...prev, ...vals } : prev));
                        showToast(t.crud.updatedSuccess);
                      } else {
                        const created = facultyProfilesCrud.addItem(vals as Omit<FacultyProfileRecord, "stt">);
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
                        facultyProfilesCrud.updateItem(stt, vals);
                        setSelectedFaculty((prev) => (prev?.stt === stt ? { ...prev, ...vals } : prev));
                        showToast(t.crud.updatedSuccess);
                      }
                    },
                  })
                }
                onDelete={(f) =>
                  setDeleteConfirm({
                    itemLabel: f.fullName,
                    onConfirm: () => {
                      facultyProfilesCrud.deleteItem(f.stt);
                      if (selectedFaculty?.stt === f.stt) setSelectedFaculty(null);
                      setDeleteConfirm(null);
                      showToast(t.crud.deletedSuccess);
                    },
                  })
                }
                t={t}
              />
            )}

            {/* 12. CHỨNG CHỈ SƯ PHẠM */}
            {currentView === "certificate" && (
              <TableList<CertificateRecord>
                breadcrumbLabel={t.nav.certificate}
                title={t.certificate.listTitle}
                data={certificatesCrud.items}
                searchQuery={certSearch}
                onSearchChange={setCertSearch}
                searchPlaceholder={t.certificate.searchPlaceholder}
                searchPredicate={(c, q) =>
                  c.fullName.toLowerCase().includes(q) ||
                  c.major.toLowerCase().includes(q) ||
                  trData(c.major, currentLang).toLowerCase().includes(q)
                }
                filter={{
                  value: certGenderFilter,
                  onChange: setCertGenderFilter,
                  options: [
                    { value: "all", label: `${t.certificate.colGender}: ${t.crud.all}` },
                    { value: "Nam", label: trData("Nam", currentLang) },
                    { value: "Nữ", label: trData("Nữ", currentLang) },
                  ],
                  predicate: (c, f) => c.gender === f,
                }}
                canCreate={perm("certificate").create}
                canEdit={perm("certificate").edit}
                canDelete={perm("certificate").delete}
                selectedItem={selectedCert}
                onSelectItem={setSelectedCert}
                columns={[
                  { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (c) => c.stt },
                  { key: "fullName", header: t.certificate.colName, render: (c, sel) => <strong style={{ color: sel ? "#BE123C" : "inherit" }}>{c.fullName}</strong> },
                  { key: "dob", header: t.certificate.colDob, render: (c) => c.dob },
                  { key: "birthPlace", header: t.certificate.colBirthPlace, render: (c) => trData(c.birthPlace, currentLang) },
                  { key: "gender", header: t.certificate.colGender, render: (c) => trData(c.gender, currentLang) },
                  { key: "academicDegree", header: t.certificate.colDegree, render: (c) => trData(c.academicDegree, currentLang) },
                  { key: "major", header: t.certificate.colMajor, render: (c) => trData(c.major, currentLang) },
                  { key: "certTypes", header: t.certificate.colCertTypes, render: (c) => trData(c.certTypes, currentLang) },
                ]}
                detailTitle={(c) => `${c.fullName} - ${t.certificate.detailSuffix}`}
                detailFields={[
                  { label: t.certificate.colName, value: (c) => c.fullName },
                  { label: t.certificate.colPedagogy, value: (c) => trData(c.pedagogyCert, currentLang) },
                  { label: t.certificate.colManager, value: (c) => trData(c.managerCert, currentLang) },
                  { label: t.certificate.colItAdvanced, value: (c) => trData(c.itAdvancedCert, currentLang) },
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
                    initialValues: { gender: "Nam", academicDegree: "Tiến sĩ", entryYear: 2020 },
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
                        certificatesCrud.updateItem(stt, vals);
                        setSelectedCert((prev) => (prev?.stt === stt ? { ...prev, ...vals } : prev));
                        showToast(t.crud.updatedSuccess);
                      } else {
                        const created = certificatesCrud.addItem(vals as Omit<CertificateRecord, "stt">);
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
                        certificatesCrud.updateItem(stt, vals);
                        setSelectedCert((prev) => (prev?.stt === stt ? { ...prev, ...vals } : prev));
                        showToast(t.crud.updatedSuccess);
                      }
                    },
                  })
                }
                onDelete={(c) =>
                  setDeleteConfirm({
                    itemLabel: c.fullName,
                    onConfirm: () => {
                      certificatesCrud.deleteItem(c.stt);
                      if (selectedCert?.stt === c.stt) setSelectedCert(null);
                      setDeleteConfirm(null);
                      showToast(t.crud.deletedSuccess);
                    },
                  })
                }
                t={t}
              />
            )}

            {/* 13. TÀI KHOẢN */}
            {currentView === "accounts" && (
              <TableList<AccountRecord>
                breadcrumbLabel={t.nav.accounts}
                title={t.accounts.listTitle}
                data={accountsCrud.items}
                searchQuery={accountSearch}
                onSearchChange={setAccountSearch}
                searchPlaceholder={t.accounts.searchPlaceholder}
                searchPredicate={(acc, q) =>
                  acc.unit.toLowerCase().includes(q) ||
                  trData(acc.unit, currentLang).toLowerCase().includes(q) ||
                  acc.code.toLowerCase().includes(q) ||
                  acc.email.toLowerCase().includes(q)
                }
                filter={{
                  value: accountStatusFilter,
                  onChange: setAccountStatusFilter,
                  options: [
                    { value: "all", label: `${t.accounts.colStatus}: ${t.crud.all}` },
                    { value: "active", label: t.statuses.active },
                    { value: "locked", label: t.statuses.locked },
                  ],
                  predicate: (acc, f) => acc.status === f,
                }}
                canCreate={perm("accounts").create}
                canEdit={(acc) =>
                  perm("accounts").edit ||
                  acc.code.toLowerCase() === (user.code || "").toLowerCase() ||
                  acc.email.toLowerCase() === (user.email || "").toLowerCase()
                }
                canDelete={perm("accounts").delete}
                extraRowActions={
                  user.role === "admin"
                    ? (acc) => (
                        <button
                          type="button"
                          className="table-action-icon"
                          title={t.permissions.managePermBtn}
                          onClick={() => openPermissionModal(acc)}
                          style={{ color: "#7a1a2a" }}
                        >
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                          </svg>
                        </button>
                      )
                    : undefined
                }
                selectedItem={selectedAccount}
                onSelectItem={setSelectedAccount}
                topSlot={
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", marginBottom: "20px" }}>
                    <div className="kpi-stat-card">
                      <div className="kpi-stat-label">{t.accounts.totalLabel}</div>
                      <div className="kpi-stat-number">{totalAccounts}</div>
                      <span className="kpi-stat-sub">{t.accounts.totalSub}</span>
                    </div>
                    <div className="kpi-stat-card">
                      <div className="kpi-stat-label">{t.accounts.activeLabel}</div>
                      <div className="kpi-stat-number" style={{ color: "#16a34a" }}>{activeAccounts}</div>
                      <span className="kpi-stat-sub">{t.accounts.activeSub}</span>
                    </div>
                    <div className="kpi-stat-card">
                      <div className="kpi-stat-label">{t.accounts.lockedLabel}</div>
                      <div className="kpi-stat-number" style={{ color: "#e11d48" }}>{lockedAccounts}</div>
                      <span className="kpi-stat-sub">{t.accounts.lockedSub}</span>
                    </div>
                  </div>
                }
                columns={[
                  { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (acc) => acc.stt },
                  { key: "unit", header: t.accounts.colUnit, render: (acc, sel) => <strong style={{ color: sel ? "#BE123C" : "inherit" }}>{trData(acc.unit, currentLang)}</strong> },
                  { key: "code", header: t.accounts.colCode, render: (acc) => acc.code },
                  { key: "email", header: t.accounts.colEmail, render: (acc) => acc.email },
                  { key: "role", header: t.accounts.colRole, render: (acc) => trData(acc.role, currentLang) },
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
                  { label: t.accounts.colUnit, value: (acc) => trData(acc.unit, currentLang) },
                  { label: t.accounts.colCode, value: (acc) => acc.code },
                  { label: t.accounts.colEmail, value: (acc) => acc.email },
                  { label: t.accounts.colRole, value: (acc) => trData(acc.role, currentLang) },
                  { label: t.accounts.colStatus, value: (acc) => (acc.status === "active" ? t.statuses.active : t.statuses.locked), highlight: true },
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
                      const payload = { ...vals, status, statusText: status === "active" ? t.statuses.active : t.statuses.locked } as Omit<AccountRecord, "stt">;
                      if (stt) {
                        accountsCrud.updateItem(stt, payload);
                        setSelectedAccount((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      } else {
                        const created = accountsCrud.addItem(payload);
                        setSelectedAccount(created);
                        showToast(t.crud.addedSuccess);
                      }
                    },
                  })
                }
                onEdit={(acc) => {
                  if (user.role !== "admin") {
                    openSelfProfileEditModal();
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
                      const payload = { ...vals, status, statusText: status === "active" ? t.statuses.active : t.statuses.locked } as Partial<AccountRecord>;
                      if (stt) {
                        accountsCrud.updateItem(stt, payload);
                        setSelectedAccount((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      }
                    },
                  });
                }}
                onDelete={(acc) =>
                  setDeleteConfirm({
                    itemLabel: `${acc.code} (${acc.email})`,
                    onConfirm: () => {
                      accountsCrud.deleteItem(acc.stt);
                      if (selectedAccount?.stt === acc.stt) setSelectedAccount(null);
                      setDeleteConfirm(null);
                      showToast(t.crud.deletedSuccess);
                    },
                  })
                }
                t={t}
              />
            )}

            {/* 14. HỘI THẢO KHOA HỌC */}
            {currentView === "conference" && (
              <TableList<ConferenceRecord>
                breadcrumbLabel={t.nav.conference}
                title={t.conference.listTitle}
                data={conferencesCrud.items}
                searchQuery={confSearch}
                onSearchChange={setConfSearch}
                searchPlaceholder={t.conference.searchPlaceholder}
                searchPredicate={(conf, q) =>
                  conf.conference.toLowerCase().includes(q) ||
                  trData(conf.conference, currentLang).toLowerCase().includes(q) ||
                  conf.location.toLowerCase().includes(q) ||
                  conf.field.toLowerCase().includes(q)
                }
                filter={{
                  value: confStatusFilter,
                  onChange: setConfStatusFilter,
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
                  { key: "stt", header: t.crud.stt, className: "table-col-stt", render: (conf) => conf.stt },
                  { key: "conference", header: t.conference.colConference, render: (conf, sel) => <strong style={{ color: sel ? "#BE123C" : "inherit" }}>{trData(conf.conference, currentLang)}</strong>, csvValue: (conf) => trData(conf.conference, currentLang) },
                  { key: "deadline", header: t.conference.colDeadline, render: (conf) => conf.deadline },
                  { key: "eventDates", header: t.conference.colEventDates, render: (conf) => conf.eventDates },
                  { key: "location", header: t.conference.colLocation, render: (conf) => trData(conf.location, currentLang), csvValue: (conf) => trData(conf.location, currentLang) },
                  { key: "field", header: t.conference.colField, render: (conf) => trData(conf.field, currentLang), csvValue: (conf) => trData(conf.field, currentLang) },
                  {
                    key: "status",
                    header: t.conference.colStatus,
                    render: (conf) => (
                      <span className={`badge-tag-status ${conf.status === "ended" ? "badge-tag-status--success" : conf.status === "upcoming" ? "badge-tag-status--info" : "badge-tag-status--warning"}`}>
                        {getConfStatusText(conf.status)}
                      </span>
                    ),
                    csvValue: (conf) => getConfStatusText(conf.status),
                  },
                ]}
                detailTitle={(conf) => trData(conf.conference, currentLang)}
                detailFields={[
                  { label: t.conference.colConference, value: (conf) => trData(conf.conference, currentLang) },
                  { label: t.conference.colOrganizer, value: (conf) => conf.organizer || "—" },
                  { label: t.conference.colDeadline, value: (conf) => conf.deadline },
                  { label: t.conference.colEventDates, value: (conf) => conf.eventDates },
                  { label: t.conference.colLocation, value: (conf) => trData(conf.location, currentLang) },
                  { label: t.conference.colField, value: (conf) => trData(conf.field, currentLang) },
                  { label: t.conference.colStatus, value: (conf) => getConfStatusText(conf.status), highlight: true },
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
                      const payload = { ...vals, status, statusText: getConfStatusText(status) } as Omit<ConferenceRecord, "stt">;
                      if (stt) {
                        conferencesCrud.updateItem(stt, payload);
                        setSelectedConf((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      } else {
                        const created = conferencesCrud.addItem(payload);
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
                      const payload = { ...vals, status, statusText: getConfStatusText(status) } as Partial<ConferenceRecord>;
                      if (stt) {
                        conferencesCrud.updateItem(stt, payload);
                        setSelectedConf((prev) => (prev?.stt === stt ? { ...prev, ...payload } : prev));
                        showToast(t.crud.updatedSuccess);
                      }
                    },
                  })
                }
                onDelete={(conf) =>
                  setDeleteConfirm({
                    itemLabel: trData(conf.conference, currentLang),
                    onConfirm: () => {
                      conferencesCrud.deleteItem(conf.stt);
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
            )}
          </div>
        </main>
      </div>

      {/* MODAL FORM CRUD DÙNG CHUNG (3 TAB CHUẨN FIGMA) */}
      <ModalForm
        isOpen={Boolean(crudModal)}
        title={crudModal?.title || ""}
        tabs={crudModal?.tabs}
        fields={crudModal?.fields || []}
        initialValues={crudModal?.initialValues}
        showUpload={Boolean(crudModal?.showUpload)}
        submitLabel={crudModal?.editingStt ? t.save : t.submitApproval}
        lang={currentLang}
        onClose={() => setCrudModal(null)}
        onSubmit={(values) => {
          if (crudModal) {
            crudModal.onSave(values, crudModal.editingStt);
            setCrudModal(null);
          }
        }}
        t={t}
      />

      {/* HỘP THOẠI XÁC NHẬN XÓA DÙNG CHUNG */}
      <DeleteConfirm
        isOpen={Boolean(deleteConfirm)}
        itemLabel={deleteConfirm?.itemLabel}
        onCancel={() => setDeleteConfirm(null)}
        onConfirm={() => deleteConfirm?.onConfirm()}
        t={t}
      />

      {/* MODAL YÊU CẦU BỔ SUNG HỒ SƠ (ADMIN) */}
      {supplementRequest && (
        <div
          className="confirm-dialog-backdrop"
          onClick={() => setSupplementRequest(null)}
        >
          <div
            className="confirm-dialog-card supplement-dialog-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="confirm-dialog-title">{t.approval.supplementTitle}</h4>
            <p className="confirm-dialog-desc">
              {`${t.workflowNotifs.supplementSuffix} ${supplementRequest.label}`}
            </p>
            <div className="supplement-dialog-note-row">
              <label className="modal-form-label">{t.approval.supplementNoteLabel}</label>
              <textarea
                className="modal-form-textarea supplement-dialog-textarea"
                value={supplementNote}
                placeholder={t.approval.supplementNotePlaceholder}
                onChange={(e) => setSupplementNote(e.target.value)}
              />
            </div>
            {supplementError && <div className="password-modal-error">{supplementError}</div>}
            <div className="confirm-dialog-actions">
              <button
                type="button"
                className="btn-dialog-cancel"
                onClick={() => setSupplementRequest(null)}
              >
                {t.cancel}
              </button>
              <button
                type="button"
                className="btn-dialog-ok"
                onClick={() => {
                  if (!supplementNote.trim()) {
                    setSupplementError(t.approval.supplementNoteRequired);
                    return;
                  }
                  supplementRequest.onSubmit(supplementNote.trim());
                }}
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ĐỔI MẬT KHẨU (GỌI TỪ MENU TÀI KHOẢN) */}
      {isChangePasswordOpen && (
        <div
          className="confirm-dialog-backdrop"
          onClick={() => setIsChangePasswordOpen(false)}
        >
          <div
            className="password-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="password-modal-header">
              <h4 className="password-modal-title">{t.changePassword}</h4>
              <button
                type="button"
                className="crud-modal-close"
                onClick={() => setIsChangePasswordOpen(false)}
                aria-label={t.close}
              >
                ✕
              </button>
            </div>

            <form className="password-modal-form" onSubmit={handleChangePasswordSubmit}>
              <label className="field">
                <span className="field-label">
                  {t.passwordOld}<span className="field-label--req">*</span>
                </span>
                <span className="field-box">
                  <LockIcon />
                  <input
                    className="field-input"
                    type={showOldPass ? "text" : "password"}
                    placeholder={t.passwordOldPlaceholder}
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    required
                  />
                  <button type="button" className="field-toggle" onClick={() => setShowOldPass(!showOldPass)}>
                    {showOldPass ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </span>
              </label>

              <label className="field">
                <span className="field-label">
                  {t.passwordNew}<span className="field-label--req">*</span>
                </span>
                <span className="field-box">
                  <LockIcon />
                  <input
                    className="field-input"
                    type={showNewPass ? "text" : "password"}
                    placeholder={t.passwordNewPlaceholder}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                  <button type="button" className="field-toggle" onClick={() => setShowNewPass(!showNewPass)}>
                    {showNewPass ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </span>
              </label>

              <label className="field">
                <span className="field-label">
                  {t.passwordConfirm} <span className="field-label--req">*</span>
                </span>
                <span className="field-box">
                  <LockIcon />
                  <input
                    className="field-input"
                    type={showConfirmPass ? "text" : "password"}
                    placeholder={t.passwordConfirmPlaceholder}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <button type="button" className="field-toggle" onClick={() => setShowConfirmPass(!showConfirmPass)}>
                    {showConfirmPass ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </span>
              </label>

              {passwordError && <div className="password-modal-error">{passwordError}</div>}

              <div className="password-modal-actions">
                <button type="button" className="btn-modal-cancel" onClick={() => setIsChangePasswordOpen(false)}>
                  {t.cancel}
                </button>
                <button type="submit" className="btn-modal-submit">
                  {t.passwordSaveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL POPUP "Xem chi tiết thông báo" */}
      {selectedNotif && (
        <div className="confirm-dialog-backdrop" onClick={() => setSelectedNotif(null)}>
          <div className="confirm-dialog-card" style={{ maxWidth: 440, textAlign: "left" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <span className="notif-category-pill">{trData(selectedNotif.category, currentLang)}</span>
              <span style={{ fontSize: 11, color: "#94a3b8" }}>{trData(selectedNotif.time, currentLang)}</span>
            </div>
            <h4 style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", margin: "0 0 10px" }}>
              {notifText(selectedNotif, "title")}
            </h4>
            <p style={{ fontSize: 13, color: "#334155", lineHeight: 1.5, margin: "0 0 20px" }}>
              {notifText(selectedNotif, "content")}
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button type="button" className="btn-modal-cancel" onClick={() => setSelectedNotif(null)}>{t.close}</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL POPUP "Thông tin cá nhân người dùng" */}
      {isProfileModalOpen && (
        <div className="confirm-dialog-backdrop" onClick={() => setIsProfileModalOpen(false)}>
          <div className="confirm-dialog-card" style={{ maxWidth: 460, textAlign: "left" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18, paddingBottom: 14, borderBottom: "1px solid #f1f5f9" }}>
              <BlackUserAvatar size={50} />
              <div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#0f172a" }}>{trData(user.fullName, currentLang) || "Name"}</h3>
                <span style={{ fontSize: 12, color: "#64748b" }}>
                  {user.code || "NumberID"} - {user.email || (user.code ? `${user.code}@vju.ac.vn` : "NumberID@vju.ac.vn")}
                </span>
                <span style={{ display: "block", fontSize: 11, color: "#be123c", fontWeight: 600, marginTop: 2 }}>{roleLabel}</span>
              </div>
            </div>

            <div className="record-fields-grid" style={{ marginBottom: 20 }}>
              <div className="record-field-item"><span className="record-field-label">{t.staffCode}</span><span className="record-field-value">{user.code || "AD-001"}</span></div>
              <div className="record-field-item"><span className="record-field-label">{t.workUnit}</span><span className="record-field-value">{trData(user.department, currentLang) || trData("Trường Đại học Việt Nhật", currentLang)}</span></div>
              <div className="record-field-item"><span className="record-field-label">{t.accountStatus}</span><span className="record-field-value" style={{ color: "#16a34a" }}>● {t.activeStatus}</span></div>
              <div className="record-field-item"><span className="record-field-label">{t.systemPermission}</span><span className="record-field-value">{permissionLabel}</span></div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button type="button" className="btn-modal-cancel" onClick={() => setIsProfileModalOpen(false)}>{t.close}</button>
              <button type="button" className="btn-modal-submit" onClick={openSelfProfileEditModal}>
                {t.permissions.editOwnProfile}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PHÂN QUYỀN & VAI TRÒ CHO QUẢN TRỊ VIÊN (~500x500) */}
      {permModalTarget && (
        <div className="course-modal-backdrop" onClick={() => setPermModalTarget(null)}>
          <div className="course-modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ flexShrink: 0 }}>
              <div className="crud-modal-header" style={{ marginBottom: 12, paddingBottom: 10 }}>
                <h3 className="course-modal-title">{t.permissions.managePermTitle}</h3>
                <button type="button" className="crud-modal-close" onClick={() => setPermModalTarget(null)} aria-label={t.close}>✕</button>
              </div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 12, padding: "10px 12px", background: "#f8fafc", borderRadius: 10, border: "1px solid #e2e8f0" }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>
                    {permModalTarget.fullName ? trData(permModalTarget.fullName, currentLang) : permModalTarget.code}
                  </div>
                  <div style={{ fontSize: 11.5, color: "#64748b" }}>{permModalTarget.code} · {permModalTarget.email}</div>
                </div>
                <select
                  className="select-filter-dropdown"
                  value={permDraftRole}
                  onChange={(e) => {
                    const nextRole = e.target.value as Role;
                    setPermDraftRole(nextRole);
                    setPermDraftModules(DEFAULT_ROLE_PERMISSIONS[nextRole]);
                  }}
                >
                  <option value="admin">{t.adminRole}</option>
                  <option value="teacher">{t.teacherRole}</option>
                  <option value="student">{t.studentRole}</option>
                </select>
              </div>
            </div>

            <div className="modal-tab-content">
              <table className="perm-table">
                <thead>
                  <tr>
                    <th>{t.permissions.permModuleCol}</th>
                    <th>{t.permissions.permCreateCol}</th>
                    <th>{t.permissions.permEditCol}</th>
                    <th>{t.permissions.permDeleteCol}</th>
                  </tr>
                </thead>
                <tbody>
                  {PERMISSION_MODULES.map((mod) => {
                    const modLabelMap: Record<PermissionModuleKey, string> = {
                      overview: t.nav.overview,
                      courses: t.nav.courses,
                      publications: t.nav.publications,
                      "master-guide": t.nav.masterGuide,
                      "bachelor-guide": t.nav.bachelorGuide,
                      "student-research": t.nav.studentResearch,
                      "lecturer-topics": t.nav.lecturerTopics,
                      phd: t.nav.phd,
                      "lecturer-info": t.nav.lecturerInfo,
                      certificate: t.nav.certificate,
                      accounts: t.nav.accounts,
                      conference: t.nav.conference,
                    };
                    const mPerm = permDraftModules[mod];
                    return (
                      <tr key={mod}>
                        <td>{modLabelMap[mod]}</td>
                        {(["create", "edit", "delete"] as const).map((action) => (
                          <td key={action}>
                            <input
                              type="checkbox"
                              checked={mPerm[action]}
                              onChange={(e) =>
                                setPermDraftModules((prev) => ({
                                  ...prev,
                                  [mod]: { ...prev[mod], [action]: e.target.checked },
                                }))
                              }
                            />
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="modal-footer-actions">
              <button type="button" className="btn-modal-cancel" onClick={() => setPermModalTarget(null)}>{t.cancel}</button>
              <button
                type="button"
                className="btn-modal-submit"
                onClick={() => {
                  saveUserPermissionOverride({
                    code: permModalTarget.code,
                    email: permModalTarget.email,
                    role: permDraftRole,
                    modules: permDraftModules,
                  });
                  accountsCrud.updateItem(permModalTarget.stt, {
                    role: roleToVietnameseLabel(permDraftRole),
                  });
                  if (
                    permModalTarget.code.toLowerCase() === (user.code || "").toLowerCase() ||
                    permModalTarget.email.toLowerCase() === (user.email || "").toLowerCase()
                  ) {
                    setUser((prev) => ({ ...prev, role: permDraftRole }));
                  }
                  setPermVersion((v) => v + 1);
                  setPermModalTarget(null);
                  pushWorkflowNotification("perm", permModalTarget.code, "accounts");
                  showToast(t.permissions.permSavedSuccess);
                }}
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL POPUP "Xác nhận đăng xuất?" */}
      {isLogoutConfirmOpen && (
        <div
          className="confirm-dialog-backdrop"
          onClick={() => setIsLogoutConfirmOpen(false)}
        >
          <div
            className="confirm-dialog-card"
            onClick={(e) => e.stopPropagation()}
          >
            <h4 className="confirm-dialog-title">{t.confirmLogoutTitle}</h4>
            {t.confirmLogoutDesc ? <p className="confirm-dialog-desc">{t.confirmLogoutDesc}</p> : null}
            <div className="confirm-dialog-actions">
              <button
                type="button"
                className="btn-dialog-cancel"
                onClick={() => setIsLogoutConfirmOpen(false)}
              >
                {t.cancel}
              </button>
              <button
                type="button"
                className="btn-dialog-logout"
                onClick={() => {
                  setIsLogoutConfirmOpen(false);
                  onLogout();
                }}
              >
                {t.logout}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

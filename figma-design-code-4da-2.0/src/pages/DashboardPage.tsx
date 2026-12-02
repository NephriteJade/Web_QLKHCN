import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";

import "@src/styles/dashboard.css";
import { DASHBOARD_SCENE } from "@src/assets/images";
import { DeleteConfirm } from "@src/components/common/DeleteConfirm";
import { ModalForm } from "@src/components/common/ModalForm";
import {
  AccountNavIcon,
  BachelorGuideNavIcon,
  BlackUserAvatar,
  CertificateNavIcon,
  ConferenceNavIcon,
  CoursesNavIcon,
  HomeNavIcon,
  LecturerInfoNavIcon,
  LecturerTopicNavIcon,
  MasterGuideNavIcon,
  OverviewNavIcon,
  PhdCandidateNavIcon,
  PublicationsNavIcon,
  StudentResearchNavIcon,
} from "@src/components/icons/DashboardIcons";
import { EyeIcon, EyeOffIcon, LockIcon } from "@src/components/icons/LoginIcons";
import { Header } from "@src/components/layout/Header";
import { Sidebar, type SidebarItemDef } from "@src/components/layout/Sidebar";
import { useCrud } from "@src/hooks/useCrud";
import { useLanguage } from "@src/hooks/useLanguage";
import { useNotifications } from "@src/hooks/useNotifications";
import { usePermissions } from "@src/hooks/usePermissions";
import { TRANSLATIONS, type Language } from "@src/i18n/translations";
import { AccountsPage } from "@src/pages/AccountsPage";
import { ChangePasswordPage } from "@src/pages/ChangePasswordPage";
import { ConferencesPage } from "@src/pages/ConferencesPage";
import { CoursesPage } from "@src/pages/CoursesPage";
import {
  CertificatePage,
  LecturerInfoPage,
} from "@src/pages/FacultyProfilesPage";
import {
  BachelorGuidePage,
  MasterGuidePage,
  PhdPage,
} from "@src/pages/GuidesPage";
import { HomePage } from "@src/pages/HomePage";
import { LecturerTopicsPage } from "@src/pages/LecturerTopicsPage";
import { OverviewPage } from "@src/pages/OverviewPage";
import { PublicationsPage } from "@src/pages/PublicationsPage";
import { StudentResearchPage } from "@src/pages/StudentResearchPage";
import type {
  ActiveCrudModal,
  ActiveDeleteConfirm,
  SharedPageProps,
} from "@src/types";
import { authService } from "@src/services/authService";
import { dashboardService } from "@src/services/dashboardService";
import {
  INITIAL_ACCOUNTS,
  INITIAL_BACHELOR_THESES,
  INITIAL_CERTIFICATES,
  INITIAL_CONFERENCES,
  INITIAL_COURSES,
  INITIAL_FACULTY_PROFILES,
  INITIAL_FACULTY_TOPICS,
  INITIAL_MASTER_THESES,
  INITIAL_PHD_CANDIDATES,
  INITIAL_PUBLICATIONS,
  INITIAL_STUDENT_RESEARCH,
  OVERVIEW_TASKS,
} from "@src/services/localData";
import {
  DEFAULT_ROLE_PERMISSIONS,
  getEffectiveRolePermissions,
  PERMISSION_MODULES,
  saveUserPermissionOverride,
} from "@src/services/permissionService";
import { publicationService } from "@src/services/publicationService";
import { researchService } from "@src/services/researchService";
import { workshopService } from "@src/services/workshopService";
import type {
  AccountRecord,
  BachelorThesisRecord,
  CertificateRecord,
  ConferenceRecord,
  CourseRow,
  FacultyProfileRecord,
  FacultyTopicRecord,
  MasterThesisRecord,
  NavItemKey,
  NotificationItem,
  OverviewTask,
  PermissionModuleKey,
  PhdCandidateRecord,
  PublicationRecord,
  Role,
  RolePermissionMap,
  StudentResearchRecord,
  User,
  WorkflowFields,
} from "@src/types";
import { trData } from "@src/utils/i18n";
import {
  mapRoleLabelToRole,
  roleToVietnameseLabel,
} from "@src/utils/permissions";
import { computeDashboardStats } from "@src/utils/statistics";

export function DashboardPage({
  user: initialUser,
  onLogout,
  onUserUpdate,
}: {
  user: User | null | undefined;
  onLogout: () => void;
  onUserUpdate?: ((user: User) => void) | undefined;
}) {
  if (!initialUser || !initialUser.id || !initialUser.role) {
    return null;
  }
  return (
    <DashboardContent
      user={initialUser}
      onLogout={onLogout}
      onUserUpdate={onUserUpdate}
    />
  );
}

function DashboardContent({
  user: initialUser,
  onLogout,
  onUserUpdate,
}: {
  user: User;
  onLogout: () => void;
  onUserUpdate?: ((user: User) => void) | undefined;
}) {
  const [user, setUser] = useState<User>(initialUser);
  useEffect(() => {
    setUser(initialUser);
  }, [initialUser]);

  // Đa ngôn ngữ dùng chung toàn cục (VI / EN / JA)
  const { currentLang, setCurrentLang, t } = useLanguage();
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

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

  // Hệ thống Thông báo dùng chung toàn cục
  const { notifications, setNotifications, unreadCount, markAllAsRead } =
    useNotifications();
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const [selectedNotif, setSelectedNotif] = useState<NotificationItem | null>(
    null,
  );

  const notifText = (item: NotificationItem, field: "title" | "content") =>
    item.i18n?.[currentLang]?.[field] || trData(item[field], currentLang);

  const handleMarkAllRead = () => {
    markAllAsRead();
    showToast(t.markAllRead);
  };

  const handleOpenNotification = (item: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read: true } : n)),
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

  const ALL_SIDEBAR_ITEMS: SidebarItemDef[] = [
    { id: "home", label: t.nav.home, icon: () => <HomeNavIcon />, roles: ["admin", "student", "teacher"] },
    { id: "overview", label: t.nav.overview, icon: () => <OverviewNavIcon />, roles: ["admin", "student", "teacher"] },
    { id: "courses", label: t.nav.courses, icon: () => <CoursesNavIcon />, roles: ["admin", "student", "teacher"] },
    { id: "publications", label: t.nav.publications, icon: () => <PublicationsNavIcon />, roles: ["admin", "teacher"] },
    { id: "master-guide", label: t.nav.masterGuide, icon: () => <MasterGuideNavIcon />, roles: ["admin", "teacher"] },
    { id: "bachelor-guide", label: t.nav.bachelorGuide, icon: () => <BachelorGuideNavIcon />, roles: ["admin", "student", "teacher"] },
    { id: "student-research", label: t.nav.studentResearch, icon: () => <StudentResearchNavIcon />, roles: ["admin", "student", "teacher"] },
    { id: "lecturer-topics", label: t.nav.lecturerTopics, icon: () => <LecturerTopicNavIcon />, roles: ["admin", "teacher"] },
    { id: "phd", label: t.nav.phd, icon: () => <PhdCandidateNavIcon />, roles: ["admin", "teacher"] },
    { id: "lecturer-info", label: t.nav.lecturerInfo, icon: () => <LecturerInfoNavIcon />, roles: ["admin", "teacher"] },
    { id: "certificate", label: t.nav.certificate, icon: () => <CertificateNavIcon />, roles: ["admin", "teacher"] },
    { id: "accounts", label: t.nav.accounts, icon: () => <AccountNavIcon />, roles: ["admin"] },
    { id: "conference", label: t.nav.conference, icon: () => <ConferenceNavIcon />, roles: ["admin", "student", "teacher"] },
  ];

  const SIDEBAR_ITEMS = ALL_SIDEBAR_ITEMS.filter((item) =>
    item.roles.includes(user.role || "admin"),
  );

  useEffect(() => {
    if (
      currentView !== "change-password" &&
      !SIDEBAR_ITEMS.some((item) => item.id === currentView)
    ) {
      setCurrentView("home");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.role, currentView]);

  // Workflow helpers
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

  // CRUD hooks theo phân hệ. Mỗi hook nhận seed từ lớp services và tự gọi API
  // khi biến môi trường VITE_API_BASE_URL được cấu hình.
  const overviewTasksCrud = useCrud<OverviewTask>(
    "vju_overview_tasks",
    OVERVIEW_TASKS,
    {
      load: async () => (await dashboardService.getOverviewTasks()).data ?? [],
    },
  );
  const coursesCrud = useCrud<CourseRow>("vju_courses", INITIAL_COURSES, {
    load: async () => (await researchService.getCourses()).data ?? [],
  });
  const publicationsCrud = useCrud<PublicationRecord>(
    "vju_publications",
    INITIAL_PUBLICATIONS,
    {
      ...makeWorkflowOptions<PublicationRecord>((r) => r.title, "publications"),
      load: async () => (await publicationService.getPublications()).data ?? [],
    },
  );
  const masterCrud = useCrud<MasterThesisRecord>(
    "vju_master_theses",
    INITIAL_MASTER_THESES,
    {
      ...makeWorkflowOptions<MasterThesisRecord>(
        (r) => r.thesisName,
        "master-guide",
      ),
      load: async () => (await researchService.getMasterTheses()).data ?? [],
    },
  );
  const bachelorCrud = useCrud<BachelorThesisRecord>(
    "vju_bachelor_theses",
    INITIAL_BACHELOR_THESES,
    {
      ...makeWorkflowOptions<BachelorThesisRecord>(
        (r) => r.capstoneName,
        "bachelor-guide",
      ),
      load: async () => (await researchService.getBachelorTheses()).data ?? [],
    },
  );
  const studentResearchCrud = useCrud<StudentResearchRecord>(
    "vju_student_research",
    INITIAL_STUDENT_RESEARCH,
    {
      ...makeWorkflowOptions<StudentResearchRecord>(
        (r) => r.topicName,
        "student-research",
      ),
      load: async () => (await researchService.getStudentResearch()).data ?? [],
    },
  );
  const facultyTopicsCrud = useCrud<FacultyTopicRecord>(
    "vju_faculty_topics",
    INITIAL_FACULTY_TOPICS,
    {
      ...makeWorkflowOptions<FacultyTopicRecord>(
        (r) => r.title,
        "lecturer-topics",
      ),
      load: async () => (await researchService.getFacultyTopics()).data ?? [],
    },
  );
  const phdCrud = useCrud<PhdCandidateRecord>(
    "vju_phd_candidates",
    INITIAL_PHD_CANDIDATES,
    {
      ...makeWorkflowOptions<PhdCandidateRecord>((r) => r.thesis, "phd"),
      load: async () => (await researchService.getPhdCandidates()).data ?? [],
    },
  );
  const facultyProfilesCrud = useCrud<FacultyProfileRecord>(
    "vju_faculty_profiles",
    INITIAL_FACULTY_PROFILES,
    {
      load: async () => (await dashboardService.getFacultyProfiles()).data ?? [],
    },
  );
  const certificatesCrud = useCrud<CertificateRecord>(
    "vju_certificates",
    INITIAL_CERTIFICATES,
    {
      load: async () => (await publicationService.getCertificates()).data ?? [],
    },
  );
  const accountsCrud = useCrud<AccountRecord>(
    "vju_accounts",
    INITIAL_ACCOUNTS,
    {
      load: async () => (await dashboardService.getAccounts()).data ?? [],
    },
  );
  const conferencesCrud = useCrud<ConferenceRecord>(
    "vju_conferences",
    INITIAL_CONFERENCES,
    {
      load: async () => (await workshopService.getWorkshops()).data ?? [],
    },
  );

  const dashboardStats = useMemo(
    () =>
      computeDashboardStats({
        facultyTopics: facultyTopicsCrud.items,
        publications: publicationsCrud.items,
        masterTheses: masterCrud.items,
        bachelorTheses: bachelorCrud.items,
        phdCandidates: phdCrud.items,
        conferences: conferencesCrud.items,
      }),
    [
      facultyTopicsCrud.items,
      publicationsCrud.items,
      masterCrud.items,
      bachelorCrud.items,
      phdCrud.items,
      conferencesCrud.items,
    ],
  );

  // Modal CRUD & phân quyền
  const [crudModal, setCrudModal] = useState<ActiveCrudModal | null>(null);
  const [deleteConfirm, setDeleteConfirm] =
    useState<ActiveDeleteConfirm | null>(null);
  const [permModalTarget, setPermModalTarget] =
    useState<AccountRecord | null>(null);
  const [permDraftRole, setPermDraftRole] = useState<Role>("student");
  const [permDraftModules, setPermDraftModules] = useState<RolePermissionMap>(
    DEFAULT_ROLE_PERMISSIONS.student,
  );

  const { getModulePermission: perm, bumpPermissionVersion } =
    usePermissions(user);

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
          onUserUpdate?.(updated);
          const ownAcc = accountsCrud.items.find(
            (a) =>
              a.code.toLowerCase() === updated.code.toLowerCase() ||
              a.email.toLowerCase() === updated.email.toLowerCase(),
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

  // Đổi mật khẩu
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

  const sharedPageProps: SharedPageProps = {
    user,
    currentLang,
    t,
    perm,
    setCrudModal,
    setDeleteConfirm,
    showToast,
    approveRecord,
    openSupplementRequest,
  };

  return (
    <div className="figma-portal">
      {/* HÌNH NỀN HOA SEN & HOA ĐÀO NHẬT BẢN */}
      <div className="home-scene-backdrop" aria-hidden="true">
        <div className="home-scene-canvas">
          <div className="home-scene-inner">
            <img className="scene-img scene-ground" src={DASHBOARD_SCENE.ground} alt="" />
            <img className="scene-img scene-pond" src={DASHBOARD_SCENE.pond} alt="" />
            <img className="scene-img scene-fish" src={DASHBOARD_SCENE.fish} alt="" />
            <img className="scene-img scene-reeds" src={DASHBOARD_SCENE.reeds} alt="" />
            <img className="scene-img scene-branch" src={DASHBOARD_SCENE.branch} alt="" />
            <img className="scene-img scene-hills" src={DASHBOARD_SCENE.hills} alt="" />
            <img className="scene-img scene-bloom" src={DASHBOARD_SCENE.bloom} alt="" />
            <img className="scene-img scene-stem" src={DASHBOARD_SCENE.stem} alt="" />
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
      <Header
        user={user}
        roleLabel={roleLabel}
        currentLang={currentLang}
        setCurrentLang={setCurrentLang}
        t={t}
        isSidebarCollapsed={isSidebarCollapsed}
        onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        isLangMenuOpen={isLangMenuOpen}
        setIsLangMenuOpen={setIsLangMenuOpen}
        langRef={langRef}
        isNotifOpen={isNotifOpen}
        setIsNotifOpen={setIsNotifOpen}
        notifRef={notifRef}
        notifications={notifications}
        unreadCount={unreadCount}
        notifText={notifText}
        onMarkAllRead={handleMarkAllRead}
        onOpenNotification={handleOpenNotification}
        isUserMenuOpen={isUserMenuOpen}
        setIsUserMenuOpen={setIsUserMenuOpen}
        userMenuRef={userMenuRef}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
        onOpenChangePasswordModal={openChangePasswordModal}
        onRequestLogout={() => setIsLogoutConfirmOpen(true)}
      />

      {/* BỐ CỤC 2 CỘT */}
      <div className="figma-layout-body">
        <Sidebar
          items={SIDEBAR_ITEMS}
          currentView={currentView}
          isCollapsed={isSidebarCollapsed}
          ariaLabel={t.sidebarAriaLabel}
          onSelectView={setCurrentView}
        />

        <main className="figma-main-content">
          <div className="main-content-scroll">
            {currentView === "home" && <HomePage />}

            {currentView === "change-password" && (
              <ChangePasswordPage
                t={t}
                oldPassword={oldPassword}
                setOldPassword={setOldPassword}
                newPassword={newPassword}
                setNewPassword={setNewPassword}
                confirmPassword={confirmPassword}
                setConfirmPassword={setConfirmPassword}
                showOldPass={showOldPass}
                setShowOldPass={setShowOldPass}
                showNewPass={showNewPass}
                setShowNewPass={setShowNewPass}
                showConfirmPass={showConfirmPass}
                setShowConfirmPass={setShowConfirmPass}
                isPasswordConfirmOpen={isPasswordConfirmOpen}
                setIsPasswordConfirmOpen={setIsPasswordConfirmOpen}
                onSubmit={handlePasswordSubmit}
                onConfirmChange={handleConfirmPasswordChange}
              />
            )}

            {currentView === "overview" && (
              <OverviewPage
                {...sharedPageProps}
                crud={overviewTasksCrud}
                stats={dashboardStats}
              />
            )}

            {currentView === "courses" && (
              <CoursesPage {...sharedPageProps} crud={coursesCrud} />
            )}

            {currentView === "publications" && (
              <PublicationsPage {...sharedPageProps} crud={publicationsCrud} />
            )}

            {currentView === "master-guide" && (
              <MasterGuidePage {...sharedPageProps} crud={masterCrud} />
            )}

            {currentView === "bachelor-guide" && (
              <BachelorGuidePage {...sharedPageProps} crud={bachelorCrud} />
            )}

            {currentView === "student-research" && (
              <StudentResearchPage
                {...sharedPageProps}
                crud={studentResearchCrud}
              />
            )}

            {currentView === "lecturer-topics" && (
              <LecturerTopicsPage
                {...sharedPageProps}
                crud={facultyTopicsCrud}
              />
            )}

            {currentView === "phd" && (
              <PhdPage {...sharedPageProps} crud={phdCrud} />
            )}

            {currentView === "lecturer-info" && (
              <LecturerInfoPage
                {...sharedPageProps}
                crud={facultyProfilesCrud}
              />
            )}

            {currentView === "certificate" && (
              <CertificatePage {...sharedPageProps} crud={certificatesCrud} />
            )}

            {currentView === "accounts" && (
              <AccountsPage
                {...sharedPageProps}
                crud={accountsCrud}
                onOpenPermissionModal={openPermissionModal}
                onOpenSelfProfileEditModal={openSelfProfileEditModal}
              />
            )}

            {currentView === "conference" && (
              <ConferencesPage {...sharedPageProps} crud={conferencesCrud} />
            )}
          </div>
        </main>
      </div>

      {/* MODAL FORM CRUD DÙNG CHUNG */}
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
              <label className="modal-form-label">
                {t.approval.supplementNoteLabel}
              </label>
              <textarea
                className="modal-form-textarea supplement-dialog-textarea"
                value={supplementNote}
                placeholder={t.approval.supplementNotePlaceholder}
                onChange={(e) => setSupplementNote(e.target.value)}
              />
            </div>
            {supplementError && (
              <div className="password-modal-error">{supplementError}</div>
            )}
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

            <form
              className="password-modal-form"
              onSubmit={handleChangePasswordSubmit}
            >
              <label className="field">
                <span className="field-label">
                  {t.passwordOld}
                  <span className="field-label--req">*</span>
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
                  {t.passwordNew}
                  <span className="field-label--req">*</span>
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
                  {t.passwordConfirm}{" "}
                  <span className="field-label--req">*</span>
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

              {passwordError && (
                <div className="password-modal-error">{passwordError}</div>
              )}

              <div className="password-modal-actions">
                <button
                  type="button"
                  className="btn-modal-cancel"
                  onClick={() => setIsChangePasswordOpen(false)}
                >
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

      {/* MODAL XEM CHI TIẾT THÔNG BÁO */}
      {selectedNotif && (
        <div
          className="confirm-dialog-backdrop"
          onClick={() => setSelectedNotif(null)}
        >
          <div
            className="confirm-dialog-card"
            style={{ maxWidth: 440, textAlign: "left" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <span className="notif-category-pill">
                {trData(selectedNotif.category, currentLang)}
              </span>
              <span style={{ fontSize: 11, color: "#94a3b8" }}>
                {trData(selectedNotif.time, currentLang)}
              </span>
            </div>
            <h4
              style={{
                fontSize: 15,
                fontWeight: 700,
                color: "#0f172a",
                margin: "0 0 10px",
              }}
            >
              {notifText(selectedNotif, "title")}
            </h4>
            <p
              style={{
                fontSize: 13,
                color: "#334155",
                lineHeight: 1.5,
                margin: "0 0 20px",
              }}
            >
              {notifText(selectedNotif, "content")}
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setSelectedNotif(null)}
              >
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL THÔNG TIN CÁ NHÂN NGƯỜI DÙNG */}
      {isProfileModalOpen && (
        <div
          className="confirm-dialog-backdrop"
          onClick={() => setIsProfileModalOpen(false)}
        >
          <div
            className="confirm-dialog-card"
            style={{ maxWidth: 460, textAlign: "left" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                marginBottom: 18,
                paddingBottom: 14,
                borderBottom: "1px solid #f1f5f9",
              }}
            >
              <BlackUserAvatar size={50} />
              <div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#0f172a",
                  }}
                >
                  {trData(user.fullName, currentLang) || "Name"}
                </h3>
                <span style={{ fontSize: 12, color: "#64748b" }}>
                  {user.code || "NumberID"} -{" "}
                  {user.email ||
                    (user.code
                      ? `${user.code}@vju.ac.vn`
                      : "NumberID@vju.ac.vn")}
                </span>
                <span
                  style={{
                    display: "block",
                    fontSize: 11,
                    color: "#be123c",
                    fontWeight: 600,
                    marginTop: 2,
                  }}
                >
                  {roleLabel}
                </span>
              </div>
            </div>

            <div className="record-fields-grid" style={{ marginBottom: 20 }}>
              <div className="record-field-item">
                <span className="record-field-label">{t.staffCode}</span>
                <span className="record-field-value">
                  {user.code || "AD-001"}
                </span>
              </div>
              <div className="record-field-item">
                <span className="record-field-label">{t.workUnit}</span>
                <span className="record-field-value">
                  {trData(user.department, currentLang) ||
                    trData("Trường Đại học Việt Nhật", currentLang)}
                </span>
              </div>
              <div className="record-field-item">
                <span className="record-field-label">{t.accountStatus}</span>
                <span
                  className="record-field-value"
                  style={{ color: "#16a34a" }}
                >
                  ● {t.activeStatus}
                </span>
              </div>
              <div className="record-field-item">
                <span className="record-field-label">{t.systemPermission}</span>
                <span className="record-field-value">{permissionLabel}</span>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setIsProfileModalOpen(false)}
              >
                {t.close}
              </button>
              <button
                type="button"
                className="btn-modal-submit"
                onClick={openSelfProfileEditModal}
              >
                {t.permissions.editOwnProfile}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PHÂN QUYỀN & VAI TRÒ CHO QUẢN TRỊ VIÊN */}
      {permModalTarget && (
        <div
          className="course-modal-backdrop"
          onClick={() => setPermModalTarget(null)}
        >
          <div
            className="course-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ flexShrink: 0 }}>
              <div
                className="crud-modal-header"
                style={{ marginBottom: 12, paddingBottom: 10 }}
              >
                <h3 className="course-modal-title">
                  {t.permissions.managePermTitle}
                </h3>
                <button
                  type="button"
                  className="crud-modal-close"
                  onClick={() => setPermModalTarget(null)}
                  aria-label={t.close}
                >
                  ✕
                </button>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  marginBottom: 12,
                  padding: "10px 12px",
                  background: "#f8fafc",
                  borderRadius: 10,
                  border: "1px solid #e2e8f0",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: "#0f172a",
                    }}
                  >
                    {permModalTarget.fullName
                      ? trData(permModalTarget.fullName, currentLang)
                      : permModalTarget.code}
                  </div>
                  <div style={{ fontSize: 11.5, color: "#64748b" }}>
                    {permModalTarget.code} · {permModalTarget.email}
                  </div>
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
                        {(["create", "edit", "delete"] as const).map(
                          (action) => (
                            <td key={action}>
                              <input
                                type="checkbox"
                                checked={mPerm[action]}
                                onChange={(e) =>
                                  setPermDraftModules((prev) => ({
                                    ...prev,
                                    [mod]: {
                                      ...prev[mod],
                                      [action]: e.target.checked,
                                    },
                                  }))
                                }
                              />
                            </td>
                          ),
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="modal-footer-actions">
              <button
                type="button"
                className="btn-modal-cancel"
                onClick={() => setPermModalTarget(null)}
              >
                {t.cancel}
              </button>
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
                    permModalTarget.code.toLowerCase() ===
                      (user.code || "").toLowerCase() ||
                    permModalTarget.email.toLowerCase() ===
                      (user.email || "").toLowerCase()
                  ) {
                    setUser((prev) => ({ ...prev, role: permDraftRole }));
                  }
                  bumpPermissionVersion();
                  setPermModalTarget(null);
                  pushWorkflowNotification(
                    "perm",
                    permModalTarget.code,
                    "accounts",
                  );
                  showToast(t.permissions.permSavedSuccess);
                }}
              >
                {t.save}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL XÁC NHẬN ĐĂNG XUẤT */}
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
            {t.confirmLogoutDesc ? (
              <p className="confirm-dialog-desc">{t.confirmLogoutDesc}</p>
            ) : null}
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

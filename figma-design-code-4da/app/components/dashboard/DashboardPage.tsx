import { useEffect, useRef, useState } from "react";
import "@/styles/pages/dashboard.css";
import type { AcademicModuleKey } from "@/api/modules.api";
import { getSidebarItems, PortalSidebar } from "@/components/layout/PortalSidebar";
import { PortalHeader } from "@/components/layout/PortalHeader";
import { SceneBackdrop } from "@/components/layout/SceneBackdrop";
import { AcademicModuleView } from "@/components/academic/AcademicModuleView";
import { AccountsModuleView } from "@/components/accounts/AccountsModuleView";
import { DeleteConfirm } from "@/components/shared/modals/DeleteConfirm";
import { ModalForm } from "@/components/shared/modals/ModalForm";
import type { NavItemKey } from "@/config/navigation";
import { ACADEMIC_MODULE_REGISTRY } from "@/forms/module-registry";
import type { CrudModalConfig } from "@/forms/module-schema.types";
import { validateEmail, validatePhone } from "@/forms/module-validation";
import { useAccountsModule } from "@/hooks/useModuleCrud";
import { useNotifications } from "@/hooks/useNotifications";
import { useOverviewStats } from "@/hooks/useOverviewStats";
import { useSession } from "@/hooks/useSession";
import { useI18n } from "@/providers/I18nContext";
import { errorMessage } from "@/lib/errors";
import type { AccountRecord, NotificationItem, User } from "@/types";
import { ChangePasswordModal } from "./modals/ChangePasswordModal";
import { LogoutConfirmModal } from "./modals/LogoutConfirmModal";
import { NotificationDetailModal } from "./modals/NotificationDetailModal";
import { PermissionMatrixModal } from "./modals/PermissionMatrixModal";
import { ProfileModal } from "./modals/ProfileModal";
import { SupplementModal } from "./modals/SupplementModal";

export type { NavItemKey };

export function DashboardPage({
  user: initialUser,
  onLogout,
}: {
  user: User;
  onLogout: () => void;
}) {
  const { lang, setLang, t } = useI18n();
  const { user: sessionUser, perm, updateProfile, refreshSession } = useSession();
  const user = sessionUser || initialUser;

  const [currentView, setCurrentView] = useState<NavItemKey>("overview");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [selectedNotif, setSelectedNotif] = useState<NotificationItem | null>(null);
  const [crudModal, setCrudModal] = useState<CrudModalConfig | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    itemLabel: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [supplementRequest, setSupplementRequest] = useState<{
    label: string;
    onSubmit: (note: string) => Promise<void>;
  } | null>(null);
  const [permModalTarget, setPermModalTarget] = useState<AccountRecord | null>(null);

  const notificationsHook = useNotifications(true);
  const statsQuery = useOverviewStats(currentView === "overview", {
    academicYear: "2025-2026",
    unit: "all",
    role: user.role,
    userId: user.id,
  });
  const accountsHook = useAccountsModule(user.role === "admin");

  const showToast = (msg: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 3500);
  };

  const sidebarItems = getSidebarItems(user.role || "admin", t);
  useEffect(() => {
    if (
      currentView !== "change-password" &&
      !sidebarItems.some((item) => item.id === currentView)
    ) {
      setCurrentView("overview");
    }
  }, [user.role, currentView, sidebarItems]);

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

  const openSelfProfileEditModal = () => {
    setIsProfileModalOpen(false);
    setCrudModal({
      title: t.permissions.editOwnProfile,
      tabs: [
        { id: "t1", label: t.modalTabs.accounts[0] },
        { id: "t2", label: t.modalTabs.accounts[1] },
      ],
      editingId: user.id,
      initialValues: {
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        department: user.department,
      },
      fields: [
        { name: "fullName", label: t.permissions.fullNameLabel, tab: "t1", required: true },
        { name: "email", label: t.permissions.emailLabel, tab: "t1", required: true },
        { name: "phone", label: t.permissions.phoneLabel, tab: "t2" },
        { name: "department", label: t.workUnit, tab: "t2" },
      ],
      validate: (vals) =>
        validateEmail(vals.email, t.validation.invalidEmail) ||
        validatePhone(vals.phone, t.validation.invalidPhone),
      onSave: async (vals) => {
        await updateProfile({
          fullName: String(vals.fullName || ""),
          email: String(vals.email || ""),
          phone: String(vals.phone || ""),
          department: String(vals.department || ""),
        });
        showToast(t.permissions.profileSavedSuccess);
      },
    });
  };

  const handleOpenNotification = async (item: NotificationItem) => {
    if (!item.read) {
      await notificationsHook.markRead(item.id).catch(() => {});
    }
    const target = item.targetView as NavItemKey | undefined;
    if (target && sidebarItems.some((nav) => nav.id === target)) {
      setCurrentView(target);
      setSelectedNotif(null);
      return;
    }
    setSelectedNotif(item);
  };

  const handleRemoveNotification = async (item: NotificationItem) => {
    try {
      await notificationsHook.remove(item.id);
      if (selectedNotif?.id === item.id) setSelectedNotif(null);
      showToast(t.crud.deletedSuccess);
    } catch (err) {
      showToast(errorMessage(err));
    }
  };

  const isWorkflowSubmit =
    user.role !== "admin" &&
    currentView !== "accounts" &&
    currentView !== "change-password" &&
    Boolean(ACADEMIC_MODULE_REGISTRY[currentView as AcademicModuleKey]?.showApproval);

  return (
    <div className="figma-portal">
      <SceneBackdrop />

      {toastMessage && (
        <div className="floating-toast-alert" role="status">
          <span className="vju-toast-check">✓</span>
          <span>{toastMessage}</span>
        </div>
      )}

      <PortalHeader
        user={user}
        roleLabel={roleLabel}
        lang={lang}
        t={t}
        isSidebarCollapsed={isSidebarCollapsed}
        notifications={notificationsHook.items}
        unreadCount={notificationsHook.unreadCount}
        onToggleSidebar={() => setIsSidebarCollapsed((c) => !c)}
        onGoOverview={() => setCurrentView("overview")}
        onChangeLang={setLang}
        onMarkAllRead={async () => {
          await notificationsHook.markAllRead();
          showToast(t.markAllRead);
        }}
        onOpenNotification={handleOpenNotification}
        onRemoveNotification={handleRemoveNotification}
        onOpenProfile={() => setIsProfileModalOpen(true)}
        onOpenChangePassword={() => setIsChangePasswordOpen(true)}
        onRequestLogout={() => setIsLogoutConfirmOpen(true)}
      />

      <div className="figma-layout-body">
        <PortalSidebar
          role={user.role || "admin"}
          currentView={currentView}
          isCollapsed={isSidebarCollapsed}
          t={t}
          onSelectView={setCurrentView}
        />

        <main className="figma-screen-content">
          <div className="figma-interactive-layer">
            {currentView === "accounts" && user.role === "admin" && (
              <AccountsModuleView
                user={user}
                lang={lang}
                t={t}
                permission={perm("accounts")}
                onOpenModal={setCrudModal}
                onEditSelfProfile={openSelfProfileEditModal}
                onOpenPermMatrix={setPermModalTarget}
                onRequestDelete={(itemLabel, onConfirm) => setDeleteConfirm({ itemLabel, onConfirm })}
                onToast={showToast}
              />
            )}

            {currentView !== "accounts" && currentView !== "change-password" && (
              <AcademicModuleView
                moduleKey={currentView as AcademicModuleKey}
                user={user}
                lang={lang}
                t={t}
                permission={perm(currentView as AcademicModuleKey)}
                stats={statsQuery.data}
                onOpenModal={setCrudModal}
                onRequestDelete={(itemLabel, onConfirm) => setDeleteConfirm({ itemLabel, onConfirm })}
                onRequestSupplement={(label, onSubmit) => setSupplementRequest({ label, onSubmit })}
                onToast={showToast}
              />
            )}
          </div>
        </main>
      </div>

      <ModalForm
        isOpen={Boolean(crudModal)}
        title={crudModal?.title || ""}
        tabs={crudModal?.tabs}
        fields={crudModal?.fields || []}
        initialValues={crudModal?.initialValues}
        showUpload={Boolean(crudModal?.showUpload)}
        submitLabel={
          crudModal?.editingId || !isWorkflowSubmit ? t.save : t.submitApproval
        }
        lang={lang}
        validate={crudModal?.validate}
        onClose={() => setCrudModal(null)}
        onSubmit={async (values) => {
          if (crudModal) {
            await crudModal.onSave(values, crudModal.editingId);
            setCrudModal(null);
          }
        }}
        t={t}
      />

      <DeleteConfirm
        isOpen={Boolean(deleteConfirm)}
        itemLabel={deleteConfirm?.itemLabel}
        onCancel={() => setDeleteConfirm(null)}
        onConfirm={async () => {
          if (deleteConfirm) {
            await deleteConfirm.onConfirm();
            setDeleteConfirm(null);
          }
        }}
        t={t}
      />

      <SupplementModal
        label={supplementRequest?.label ?? null}
        t={t}
        onClose={() => setSupplementRequest(null)}
        onSubmit={async (note) => {
          if (supplementRequest) {
            await supplementRequest.onSubmit(note);
            setSupplementRequest(null);
          }
        }}
      />

      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        t={t}
        onClose={() => setIsChangePasswordOpen(false)}
        onSuccess={() => {
          setIsChangePasswordOpen(false);
          showToast(t.passwordSuccess);
        }}
      />

      <NotificationDetailModal
        notification={selectedNotif}
        lang={lang}
        t={t}
        onClose={() => setSelectedNotif(null)}
        onRemove={handleRemoveNotification}
      />

      <ProfileModal
        isOpen={isProfileModalOpen}
        user={user}
        roleLabel={roleLabel}
        permissionLabel={permissionLabel}
        lang={lang}
        t={t}
        onClose={() => setIsProfileModalOpen(false)}
        onEditSelfProfile={openSelfProfileEditModal}
      />

      <PermissionMatrixModal
        target={permModalTarget}
        lang={lang}
        t={t}
        onClose={() => setPermModalTarget(null)}
        onSave={async (target, role, modules) => {
          try {
            await accountsHook.savePermissions(target.id || target.stt, role, modules);
            if (target.id === user.id) {
              await refreshSession();
            }
            setPermModalTarget(null);
            showToast(t.permissions.permSavedSuccess);
          } catch (err) {
            showToast(errorMessage(err));
          }
        }}
      />

      <LogoutConfirmModal
        isOpen={isLogoutConfirmOpen}
        t={t}
        onCancel={() => setIsLogoutConfirmOpen(false)}
        onConfirm={() => {
          setIsLogoutConfirmOpen(false);
          onLogout();
        }}
      />
    </div>
  );
}

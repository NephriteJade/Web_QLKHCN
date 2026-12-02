import type { RefObject } from "react";
import { VJU_LOGO } from "@src/assets/images";
import {
  AccountNavIcon,
  BellIcon,
  BlackUserAvatar,
  CheckAllIcon,
  ChevronDownIcon,
  LanguageGlobeIcon,
} from "@src/components/icons/DashboardIcons";
import { LockIcon } from "@src/components/icons/LoginIcons";
import type { Language, TranslationDictionary } from "@src/i18n/translations";
import type { NotificationItem, User } from "@src/types";
import { trData } from "@src/utils/i18n";

interface HeaderProps {
  user: User;
  roleLabel: string;
  currentLang: Language;
  setCurrentLang: (lang: Language) => void;
  t: TranslationDictionary;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  isLangMenuOpen: boolean;
  setIsLangMenuOpen: (open: boolean) => void;
  langRef: RefObject<HTMLDivElement | null>;
  isNotifOpen: boolean;
  setIsNotifOpen: (open: boolean) => void;
  notifRef: RefObject<HTMLDivElement | null>;
  notifications: NotificationItem[];
  unreadCount: number;
  notifText: (item: NotificationItem, field: "title" | "content") => string;
  onMarkAllRead: () => void;
  onOpenNotification: (item: NotificationItem) => void;
  isUserMenuOpen: boolean;
  setIsUserMenuOpen: (open: boolean) => void;
  userMenuRef: RefObject<HTMLDivElement | null>;
  onOpenProfileModal: () => void;
  onOpenChangePasswordModal: () => void;
  onRequestLogout: () => void;
}

export function Header({
  user,
  roleLabel,
  currentLang,
  setCurrentLang,
  t,
  isSidebarCollapsed,
  onToggleSidebar,
  isLangMenuOpen,
  setIsLangMenuOpen,
  langRef,
  isNotifOpen,
  setIsNotifOpen,
  notifRef,
  notifications,
  unreadCount,
  notifText,
  onMarkAllRead,
  onOpenNotification,
  isUserMenuOpen,
  setIsUserMenuOpen,
  userMenuRef,
  onOpenProfileModal,
  onOpenChangePasswordModal,
  onRequestLogout,
}: HeaderProps) {
  return (
    <header className="vju-top-header">
      <div className="vju-brand-wrap">
        <button
          type="button"
          className="sidebar-toggle-btn"
          onClick={onToggleSidebar}
          aria-expanded={!isSidebarCollapsed}
          title={t.toggleMenuTitle}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <img className="vju-brand-logo" src={VJU_LOGO} alt="VJU Logo" />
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
          </button>

          {isLangMenuOpen && (
            <div className="lang-dropdown-card">
              <button
                type="button"
                className={`lang-option-btn ${
                  currentLang === "vi" ? "lang-option-btn--active" : ""
                }`}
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
                className={`lang-option-btn ${
                  currentLang === "en" ? "lang-option-btn--active" : ""
                }`}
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
                className={`lang-option-btn ${
                  currentLang === "ja" ? "lang-option-btn--active" : ""
                }`}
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
            {unreadCount > 0 && (
              <span className="notif-badge-count">{unreadCount}</span>
            )}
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
                    onClick={onMarkAllRead}
                  >
                    <CheckAllIcon />
                    <span>{t.markAllRead}</span>
                  </button>
                )}
              </div>

              <ul className="notif-list">
                {notifications.length === 0 ? (
                  <li
                    style={{
                      padding: "16px",
                      textAlign: "center",
                      color: "#64748b",
                      fontSize: "12px",
                    }}
                  >
                    {t.noNotifications}
                  </li>
                ) : (
                  notifications.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`notif-item-btn ${
                          !item.read ? "notif-item-btn--unread" : ""
                        }`}
                        onClick={() => onOpenNotification(item)}
                      >
                        {!item.read && <span className="notif-dot-unread" />}
                        <div className="notif-item-body">
                          <span className="notif-item-title">
                            {notifText(item, "title")}
                          </span>
                          <span className="notif-item-content">
                            {notifText(item, "content")}
                          </span>
                          <div className="notif-item-meta">
                            <span className="notif-category-pill">
                              {trData(item.category, currentLang)}
                            </span>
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
              <span className="user-display-name">
                {trData(user.fullName, currentLang) || "Name"}
              </span>
              <span className="user-display-sub">{user.code || "NumberID"}</span>
            </div>
            <ChevronDownIcon />
          </button>

          {isUserMenuOpen && (
            <div className="user-dropdown-card">
              <div className="dropdown-user-header">
                <BlackUserAvatar size={38} />
                <div className="dropdown-user-info">
                  <span className="dropdown-user-name">
                    {trData(user.fullName, currentLang) || "Name"}
                  </span>
                  <span className="dropdown-user-email">
                    {user.email ||
                      (user.code
                        ? `${user.code}@vju.ac.vn`
                        : "NumberID@vju.ac.vn")}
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
                    onOpenProfileModal();
                  }}
                >
                  <AccountNavIcon style={{ width: 15, height: 15 }} />
                  <span>{t.userProfile}</span>
                </button>

                <button
                  type="button"
                  className="dropdown-menu-item"
                  onClick={onOpenChangePasswordModal}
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
                    onRequestLogout();
                  }}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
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
  );
}

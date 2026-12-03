import { useEffect, useRef, useState } from "react";
import {
  AccountNavIcon,
  BellIcon,
  BlackUserAvatar,
  CheckAllIcon,
  ChevronDownIcon,
  LanguageGlobeIcon,
} from "@/components/dashboard/dashboard-icons";
import { LockIcon } from "@/components/login/login-icons";
import { PORTAL_SCENE_ASSETS } from "@/config/navigation";
import { trData, type Language, type TranslationDictionary } from "@/i18n/translations";
import type { NotificationItem, User } from "@/types";

interface PortalHeaderProps {
  user: User;
  roleLabel: string;
  lang: Language;
  t: TranslationDictionary;
  isSidebarCollapsed: boolean;
  notifications: NotificationItem[];
  unreadCount: number;
  onToggleSidebar: () => void;
  onChangeLang: (lang: Language) => void;
  onMarkAllRead: () => void;
  onOpenNotification: (item: NotificationItem) => void;
  onOpenProfile: () => void;
  onOpenChangePassword: () => void;
  onRequestLogout: () => void;
}

export function PortalHeader({
  user,
  roleLabel,
  lang,
  t,
  isSidebarCollapsed,
  notifications,
  unreadCount,
  onToggleSidebar,
  onChangeLang,
  onMarkAllRead,
  onOpenNotification,
  onOpenProfile,
  onOpenChangePassword,
  onRequestLogout,
}: PortalHeaderProps) {
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const langRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (langRef.current && !langRef.current.contains(target)) setIsLangOpen(false);
      if (notifRef.current && !notifRef.current.contains(target)) setIsNotifOpen(false);
      if (userMenuRef.current && !userMenuRef.current.contains(target)) setIsUserMenuOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const notifText = (item: NotificationItem, field: "title" | "content") =>
    item.i18n?.[lang]?.[field] || trData(item[field], lang);

  return (
    <header className="vju-top-header">
      <div className="vju-brand-wrap">
        <button
          type="button"
          className="sidebar-toggle-btn"
          onClick={onToggleSidebar}
          title={t.toggleMenuTitle}
          aria-expanded={!isSidebarCollapsed}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <img className="vju-brand-logo" src={PORTAL_SCENE_ASSETS.logo} alt="VJU Logo" />
        <div className="vju-brand-titles">
          <span className="vju-brand-school">{t.university}</span>
          <span className="vju-brand-appname">{t.systemName}</span>
        </div>
      </div>

      <div className="vju-header-right">
        <div className="lang-switcher-wrap" ref={langRef}>
          <button
            type="button"
            className="lang-trigger-btn"
            onClick={() => setIsLangOpen((o) => !o)}
            title={t.langSwitchTitle}
          >
            <LanguageGlobeIcon />
            <span className="lang-trigger-text">
              {lang === "vi" ? "VN" : lang === "en" ? "EN" : "JP"}
            </span>
            <ChevronDownIcon />
          </button>

          {isLangOpen && (
            <div className="lang-dropdown-card">
              {(
                [
                  { id: "vi", code: "VN", label: "Tiếng Việt" },
                  { id: "en", code: "EN", label: "English" },
                  { id: "ja", code: "JP", label: "日本語" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`lang-option-btn ${lang === opt.id ? "lang-option-btn--active" : ""}`}
                  onClick={() => {
                    onChangeLang(opt.id);
                    setIsLangOpen(false);
                  }}
                >
                  <span className="lang-code-tag">{opt.code}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="notif-wrap" ref={notifRef}>
          <button
            type="button"
            className="header-icon-btn"
            title={t.notifications}
            onClick={() => setIsNotifOpen((o) => !o)}
          >
            {unreadCount > 0 && <span className="notif-badge-count">{unreadCount}</span>}
            <BellIcon />
          </button>

          {isNotifOpen && (
            <div className="notif-popover-card">
              <div className="notif-popover-header">
                <h4 className="notif-popover-title">{t.notifications}</h4>
                {unreadCount > 0 && (
                  <button type="button" className="btn-mark-read-all" onClick={onMarkAllRead}>
                    <CheckAllIcon />
                    <span>{t.markAllRead}</span>
                  </button>
                )}
              </div>

              <ul className="notif-list">
                {notifications.length === 0 ? (
                  <li className="notif-empty-item">{t.noNotifications}</li>
                ) : (
                  notifications.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={`notif-item-btn ${!item.read ? "notif-item-btn--unread" : ""}`}
                        onClick={() => {
                          setIsNotifOpen(false);
                          onOpenNotification(item);
                        }}
                      >
                        {!item.read && <span className="notif-dot-unread" />}
                        <div className="notif-item-body">
                          <span className="notif-item-title">{notifText(item, "title")}</span>
                          <span className="notif-item-content">{notifText(item, "content")}</span>
                          <div className="notif-item-meta">
                            <span className="notif-category-pill">{trData(item.category, lang)}</span>
                            <span>{trData(item.time, lang)}</span>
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

        <div className="user-trigger-wrap" ref={userMenuRef}>
          <button
            type="button"
            className="user-trigger-btn"
            onClick={() => setIsUserMenuOpen((o) => !o)}
          >
            <BlackUserAvatar size={30} />
            <div className="user-text-col">
              <span className="user-display-name">{trData(user.fullName, lang) || "Name"}</span>
              <span className="user-display-sub">{user.code || "NumberID"}</span>
            </div>
            <ChevronDownIcon />
          </button>

          {isUserMenuOpen && (
            <div className="user-dropdown-card">
              <div className="dropdown-user-header">
                <BlackUserAvatar size={38} />
                <div className="dropdown-user-info">
                  <span className="dropdown-user-name">{trData(user.fullName, lang) || "Name"}</span>
                  <span className="dropdown-user-email">
                    {user.email || `${user.code}@vju.ac.vn`}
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
                    onOpenProfile();
                  }}
                >
                  <AccountNavIcon className="nav-icon-sm" />
                  <span>{t.userProfile}</span>
                </button>

                <button
                  type="button"
                  className="dropdown-menu-item"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    onOpenChangePassword();
                  }}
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
  );
}

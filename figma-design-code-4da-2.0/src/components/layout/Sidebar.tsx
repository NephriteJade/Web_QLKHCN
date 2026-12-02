import type { ReactNode } from "react";
import type { NavItemKey, Role } from "@src/types";

export interface SidebarItemDef {
  id: NavItemKey;
  label: string;
  icon: (active: boolean) => ReactNode;
  roles: Role[];
}

interface SidebarProps {
  items: SidebarItemDef[];
  currentView: NavItemKey;
  isCollapsed: boolean;
  ariaLabel: string;
  onSelectView: (view: NavItemKey) => void;
}

export function Sidebar({
  items,
  currentView,
  isCollapsed,
  ariaLabel,
  onSelectView,
}: SidebarProps) {
  return (
    <aside
      className={`figma-sidebar ${
        isCollapsed ? "figma-sidebar--collapsed" : "figma-sidebar--expanded"
      }`}
      aria-label={ariaLabel}
    >
      <ul className="sidebar-nav-list">
        {items.map((item) => {
          const isActive = currentView === item.id;
          return (
            <li key={item.id} className="sidebar-nav-item">
              <button
                type="button"
                className={`sidebar-nav-btn ${
                  isActive ? "sidebar-nav-btn--active" : ""
                }`}
                onClick={() => onSelectView(item.id)}
              >
                <span className="sidebar-nav-icon">{item.icon(isActive)}</span>
                <span className="sidebar-nav-label">{item.label}</span>
              </button>
              {isCollapsed && (
                <span className="sidebar-tooltip">{item.label}</span>
              )}
            </li>
          );
        })}
      </ul>
    </aside>
  );
}

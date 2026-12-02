// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";

import {
  AUTH_SESSION_VERSION,
  AuthService,
  authService,
} from "./authService";
import { AuthProvider } from "@src/contexts/AuthContext";
import { LanguageProvider } from "@src/contexts/LanguageContext";
import { NotificationProvider } from "@src/contexts/NotificationContext";
import { LoginPage } from "@src/pages/LoginPage";
import { DashboardPage } from "@src/pages/DashboardPage";

function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider>
      <AuthProvider>
        <NotificationProvider>{children}</NotificationProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}

const STORAGE_KEY = "vju_auth_user_session";
(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? (store.get(key) ?? null) : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

function LocationProbe() {
  const loc = useLocation();
  return <span data-testid="loc">{loc.pathname}</span>;
}

describe("Auth initialization, route guard & logout flow", () => {
  beforeEach(async () => {
    const ls = createMemoryStorage();
    const ss = createMemoryStorage();
    Object.defineProperty(window, "localStorage", { value: ls, configurable: true });
    Object.defineProperty(window, "sessionStorage", { value: ss, configurable: true });
    Object.defineProperty(globalThis, "localStorage", { value: ls, configurable: true });
    Object.defineProperty(globalThis, "sessionStorage", { value: ss, configurable: true });
    await authService.logout();
    vi.restoreAllMocks();
  });

  it("defaults currentUser to null when storage is empty (no auto-login)", () => {
    const svc = new AuthService();
    expect(svc.getCurrentUser()).toBeNull();
  });

  it("rejects and purges legacy or unverified seeded admin sessions in storage", () => {
    // Session trông giống hợp lệ nhưng được tạo bởi bản cũ (thiếu
    // sessionVersion) nên vẫn phải bị xoá để không tự đăng nhập admin.
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        id: "usr_admin_01",
        username: "admin",
        fullName: "TS. Nguyễn Hoàng Nam",
        role: "admin",
        token: "legacy_token",
        sessionVerified: true,
        authenticatedAt: Date.now(),
      }),
    );

    const svc = new AuthService();
    expect(svc.getCurrentUser()).toBeNull();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(window.sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("persists a verified session on login and clears storage completely on logout", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("offline")),
    );

    const svc = new AuthService();
    const res = await svc.login({
      role: "student",
      username: "student",
      password: "password123",
    });

    expect(res.success).toBe(true);
    expect(res.data?.role).toBe("student");
    expect(res.data?.token).toBeTruthy();
    expect(res.data?.sessionVerified).toBe(true);
    expect(res.data?.sessionVersion).toBe(AUTH_SESSION_VERSION);

    const restored = new AuthService().getCurrentUser();
    expect(restored?.username).toBe("student");
    expect(restored?.role).toBe("student");

    await svc.logout();
    expect(svc.getCurrentUser()).toBeNull();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(window.sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("redirects unauthenticated access on internal routes (/dashboard, /projects) to / and hides Sidebar/Header", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <AppProviders>
          <MemoryRouter initialEntries={["/projects"]}>
            <LocationProbe />
            <Routes>
              <Route path="/" element={<LoginPage />} />
              <Route path="*" element={<LoginPage />} />
            </Routes>
          </MemoryRouter>
        </AppProviders>,
      );
    });

    expect(container.textContent).toContain("Đăng nhập hệ thống");
    expect(container.textContent).toContain("Đăng nhập với Google (@vju.edu.vn)");
    expect(container.querySelector(".figma-sidebar")).toBeNull();
    expect(container.querySelector(".vju-top-header")).toBeNull();
    expect(container.querySelector('[data-testid="loc"]')?.textContent).toBe("/");

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it("logs in via UI role selection and logs out cleanly back to login screen", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("offline")),
    );

    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(
        <AppProviders>
          <MemoryRouter initialEntries={["/"]}>
            <Routes>
              <Route path="/" element={<LoginPage />} />
              <Route path="*" element={<LoginPage />} />
            </Routes>
          </MemoryRouter>
        </AppProviders>,
      );
    });

    const studentRoleBtn = container.querySelector(".role-card--student") as HTMLButtonElement | null;
    expect(studentRoleBtn).not.toBeNull();
    await act(async () => {
      studentRoleBtn?.click();
    });

    const fillDemoBtn = container.querySelector(".demo-fill-btn") as HTMLButtonElement | null;
    expect(fillDemoBtn).not.toBeNull();
    await act(async () => {
      fillDemoBtn?.click();
    });

    const usernameInput = container.querySelector('input[name="username"]') as HTMLInputElement | null;
    expect(usernameInput?.value).toBe("student");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          id: "usr_student_01",
          username: "student",
          fullName: "Lê Văn Nam",
          role: "student",
          roleTitle: "Sinh viên",
          email: "nam.lv@vju.edu.vn",
          code: "21020001",
          department: "Chương trình Kỹ thuật Máy tính - Khóa K68",
          token: "vju_jwt_test",
        },
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const form = container.querySelector("form.login-form") as HTMLFormElement | null;
    expect(form).not.toBeNull();
    await act(async () => {
      form?.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    expect(container.querySelector(".vju-top-header")).not.toBeNull();
    expect(container.querySelector(".figma-sidebar")).not.toBeNull();
    expect(container.textContent).toContain("Lê Văn Nam");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeTruthy();

    const userTrigger = container.querySelector(".user-trigger-btn") as HTMLButtonElement | null;
    await act(async () => {
      userTrigger?.click();
    });

    const logoutMenuItem = container.querySelector(".dropdown-menu-item--logout") as HTMLButtonElement | null;
    expect(logoutMenuItem).not.toBeNull();
    await act(async () => {
      logoutMenuItem?.click();
    });

    const confirmLogoutBtn = container.querySelector(".btn-dialog-logout") as HTMLButtonElement | null;
    expect(confirmLogoutBtn).not.toBeNull();
    await act(async () => {
      confirmLogoutBtn?.click();
    });

    expect(container.textContent).toContain("Đăng nhập hệ thống");
    expect(container.querySelector(".vju-top-header")).toBeNull();
    expect(container.querySelector(".figma-sidebar")).toBeNull();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(window.sessionStorage.getItem(STORAGE_KEY)).toBeNull();

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  it("never renders DashboardPage header or sidebar when user is null", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(<DashboardPage user={null} onLogout={() => {}} />);
    });

    expect(container.innerHTML).toBe("");
    expect(container.querySelector(".figma-sidebar")).toBeNull();
    expect(container.querySelector(".vju-top-header")).toBeNull();

    await act(async () => {
      root.unmount();
    });
    container.remove();
  });
});

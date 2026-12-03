# 1. Hiện trạng & khoảng trống so với BA
Hạng mục	Hiện tại	Cần làm theo BA
Cấu trúc	Phẳng: src/pages, src/services, src/types	Feature-based, tách features / services / schemas / routes
API base	API_ENDPOINTS dùng /api/...	Chuẩn hóa /api/v1/*
Google login	loginWithGoogle(role, email) gửi {role,email}, fallback mock	Dùng Google Identity credential/token thật → POST /api/v1/auth/google
Role	admin | teacher | student, map thủ công	Map 2 chiều với BE Admin | Lecturer | Student
Certificate	Còn đủ page/nav/type/service/mock/i18n/permission	Xóa hoàn toàn khỏi route, menu, component, quyền
Conference	Chỉ có trạng thái sự kiện	Thêm cột đăng ký: Đăng ký / Đã đăng ký / Từ chối
Accounts	Nav đã giới hạn Admin	Bổ sung route guard + stats + phân quyền chi tiết
Guard	AuthGuard gọi trực tiếp authService	Guard theo context + role + permission trước khi render
Data layer	useCrud + mock fallback luôn bật	TanStack Query + service theo phân hệ, mock chỉ ở dev
Dashboard	dashboardService	Đổi tên dashboardApiService, endpoint /api/v1/dashboard/*
# 2. Cây thư mục đề xuất
figma-design-code-4da-2.0/
├─ app/                              # Chỉ routing React Router 8 (framework layer)
│  ├─ routes.ts
│  ├─ root.tsx
│  ├─ routes/
│  │  ├─ _index.tsx                  # redirect /login hoặc /dashboard
│  │  ├─ login.tsx
│  │  ├─ forbidden.tsx
│  │  ├─ _app.tsx                    # RequireAuth + AppLayout + Outlet
│  │  ├─ _app.dashboard.tsx
│  │  ├─ _app.courses.tsx
│  │  ├─ _app.publications.tsx
│  │  ├─ _app.bachelor-guide.tsx
│  │  ├─ _app.master-guide.tsx
│  │  ├─ _app.student-research.tsx
│  │  ├─ _app.lecturer-topics.tsx
│  │  ├─ _app.phd.tsx
│  │  ├─ _app.conferences.tsx
│  │  ├─ _app.lecturer-info.tsx
│  │  ├─ _app.accounts.tsx           # RequireRole: admin
│  │  ├─ _app.profile.tsx
│  │  └─ _app.change-password.tsx
│  ├─ entry.client.tsx
│  └─ entry.server.tsx
│
├─ src/
│  ├─ app/                           # Provider & cấu hình toàn app
│  │  ├─ providers.tsx               # QueryClient + GoogleOAuthProvider + Auth/Language/Notification
│  │  └─ queryClient.ts
│  │
│  ├─ components/                    # Shared presentational, KHÔNG business logic
│  │  ├─ ui/                         # Button, Input, Select, Modal, Table, Badge, Pagination
│  │  ├─ layout/                     # AppShell, Sidebar, Header, Breadcrumb
│  │  ├─ feedback/                   # Toast, ConfirmDialog, EmptyState, ErrorBoundary
│  │  └─ icons/
│  │
│  ├─ features/                      # Vertical slices theo phân hệ
│  │  ├─ auth/
│  │  │  ├─ api/authApi.ts
│  │  │  ├─ components/{RoleSelect,LoginForm,GoogleLoginButton,ForgotPasswordForm,OtpForm}.tsx
│  │  │  ├─ guards/{RequireAuth,RequireRole}.tsx
│  │  │  ├─ hooks/{useLogin,useGoogleLogin,useLogout}.ts
│  │  │  ├─ schemas/auth.schema.ts
│  │  │  ├─ pages/LoginPage.tsx
│  │  │  └─ types.ts
│  │  ├─ overview/
│  │  ├─ courses/
│  │  ├─ projects/                   # student-research + lecturer-topics
│  │  │  ├─ api/projectApi.ts
│  │  │  ├─ components/{ProjectTable,ProjectForm,ProjectFilters}.tsx
│  │  │  ├─ hooks/{useProjects,useProjectMutations}.ts
│  │  │  ├─ schemas/project.schema.ts
│  │  │  ├─ pages/{StudentResearchPage,LecturerTopicsPage}.tsx
│  │  │  └─ types.ts
│  │  ├─ guidance/                   # bachelor-guide + master-guide
│  │  ├─ publications/
│  │  ├─ candidates/                 # phd
│  │  ├─ conferences/
│  │  ├─ lecturers/                  # lecturer-info (KHÔNG còn certificate)
│  │  ├─ accounts/
│  │  ├─ notifications/
│  │  └─ profile/                    # hồ sơ cá nhân + đổi mật khẩu
│  │
│  ├─ services/                      # Shared API layer – nơi duy nhất gọi BE
│  │  ├─ apiClient.ts                # fetch /api/v1, token, ApiResponse, ApiError
│  │  ├─ authService.ts
│  │  ├─ dashboardApiService.ts
│  │  ├─ permissionService.ts
│  │  ├─ userService.ts
│  │  ├─ lecturerService.ts
│  │  ├─ courseService.ts
│  │  ├─ projectService.ts
│  │  ├─ guidanceService.ts
│  │  ├─ publicationService.ts
│  │  ├─ candidateService.ts
│  │  ├─ conferenceService.ts
│  │  └─ notificationService.ts
│  │
│  ├─ schemas/                       # Zod dùng chung
│  │  ├─ api.schema.ts               # ApiResponse, PageResponse
│  │  └─ common.schema.ts            # dateRange, nonNegative, id...
│  │
│  ├─ types/                         # Type dùng chung
│  │  ├─ auth.ts  domain.ts  permission.ts  api.ts  index.ts
│  │
│  ├─ hooks/                         # Hook cross-feature
│  │  ├─ usePermissions.ts
│  │  ├─ useDebounce.ts
│  │  └─ usePagination.ts
│  │
│  ├─ contexts/                      # Auth/Language/Notification context
│  ├─ i18n/
│  ├─ utils/
│  ├─ mocks/                         # Chỉ dev/demo, gate bằng VITE_ENABLE_MOCK_DATA
│  ├─ styles/
│  └─ assets/
│
├─ .env.example
├─ package.json
└─ ...
Lý do từng nhóm
app/: React Router 8 framework mode cần route module ở đây. Giữ mỏng, chỉ compose guard + layout + page.
features/: mỗi phân hệ tự chứa API, hook, schema, component, page → dễ scale, dễ xóa certificate mà không đụng nơi khác.
services/: biên giới duy nhất với Backend. Khi đổi BE chỉ sửa thư mục này, UI không đổi.
schemas/: Zod validate form + response, tái sử dụng business rule (BR-05, BR-06, BR-07, BR-08).
types/: DTO/domain dùng chung, tránh import vòng giữa feature.
mocks/: chỉ còn ở dev; production không fallback mock.

# 3. File/component cũ cần xóa hoặc sửa
# 3.1. Xóa hoàn toàn certificate
File	Hành động
src/pages/FacultyProfilesPage.tsx	Tách LecturerInfoPage sang features/lecturers/pages/; xóa hàm CertificatePage
src/pages/DashboardPage.tsx	Xóa import CertificateNavIcon, CertificatePage, CertificateRecord, INITIAL_CERTIFICATES; xóa nav item dòng ~261; xóa certificatesCrud ~505; xóa block render currentView === "certificate" ~838; xóa label map certificate ~1319
src/types/domain.ts	Xóa CertificateRecord; xóa "certificate" khỏi NavItemKey
src/types/permission.ts	Xóa "certificate" khỏi PermissionModuleKey
src/services/permissionService.ts	Xóa "certificate" khỏi PERMISSION_MODULES và DEFAULT_ROLE_PERMISSIONS (3 role)
src/services/publicationService.ts	Xóa getCertificates + type import
src/services/apiClient.ts	Xóa publications.certificates
src/mocks/dashboardData.ts	Xóa INITIAL_CERTIFICATES + entry i18n riêng của module; giữ colEnglishCert/colItCert của lecturer-info
src/components/icons/DashboardIcons.tsx	Xóa CertificateNavIcon
src/i18n/translations.ts	Xóa nav.certificate, modalTabs.certificate, block certificate ở cả 3 ngôn ngữ + type tương ứng. Giữ colEnglishCert, colItCert
src/i18n/translations.ts – nav.certificate	Xóa ở vi, en, ja
src/mocks/dashboardData.ts – task "Rà soát hồ sơ chứng chỉ…"	Đổi mô tả sang nghiệp vụ khác hoặc xóa nếu không muốn nhắc tới certificate
Kiểm tra sau khi xóa: grep -ri "certificate" src app chỉ còn colEnglishCert/colItCert (hợp lệ).

# 3.2. Sửa phân quyền & role mapping
File	Hành động
src/utils/permissions.ts	Mở rộng mapRoleLabelToRole nhận Admin/Administrator/Lecturer/Teacher/Student, thêm toBackendRole
src/services/authService.ts	Chuẩn hóa role BE → FE khi nhận response; bỏ fallback mock ở production
src/services/permissionService.ts	Merge quyền BE user_permissions; accounts chỉ Admin; publications Student read-only
src/hooks/usePermissions.ts	Trả can(module, action) + canAccess(module)
src/components/auth/AuthGuard.tsx	Thay bằng RequireAuth + RequireRole dựa trên context, không gọi service trực tiếp
src/pages/DashboardPage.tsx	Bọc từng view bằng quyền module; accounts chỉ render khi user.role === "admin"
src/pages/PublicationsPage.tsx	Giữ: canCreate = role !== "student" && perm.create, canEdit theo ownership, canDelete = admin
src/pages/AccountsPage.tsx	Thêm stats tổng/hoạt động, khóa/mở khóa, phân quyền chi tiết; chặn tự khóa Admin (BR-11)

# 3.3. Sửa API layer
File	Hành động
src/services/apiClient.ts	Base /api/v1; thêm ApiError, timeout, PageResponse; bỏ endpoint certificate
src/services/dashboardService.ts	Đổi tên dashboardApiService, endpoint /dashboard/overview, /dashboard/tasks
src/services/researchService.ts	Tách thành projectService (/projects) + guidanceService (/guidance) + candidateService (/candidates)
src/services/workshopService.ts	Đổi tên conferenceService, endpoint /conferences, thêm updateRegistration
src/services/publicationService.ts	Chỉ CRUD /publications
src/services/notificationService.ts	Thêm markRead, markAllRead (PATCH /{id}/read, /read-all)
src/hooks/useCrud.ts	Chỉ dùng cho demo local; production thay bằng useQuery/useMutation

# 3.4. Sửa Conference
File	Hành động
src/types/domain.ts	Thêm registrationStatus: "register" | "registered" | "declined"
src/pages/ConferencesPage.tsx	Thêm cột Đăng ký tham dự, detail field, handler cycle trạng thái; Admin/GV được thêm/sửa, Admin xóa
src/i18n/translations.ts	Thêm statuses.register/registered/declined, conference.colRegistration ở cả 3 ngôn ngữ
src/mocks/dashboardData.ts	Seed registrationStatus cho INITIAL_CONFERENCES

# 3.5. Sửa Google login
File	Hành động
package.json	Thêm @react-oauth/google
app/root.tsx	Bọc GoogleOAuthProvider
src/pages/LoginPage.tsx	Thay onGoogleLogin(role) giả lập bằng GoogleLogin thật; xóa handleGoogleQuickLogin mock
src/services/authService.ts	loginWithGoogle({ credential, role? }), map 400/401
src/contexts/AuthContext.tsx	Đổi signature loginWithGoogle(credential, role?), thêm isHydrated
.env.example	Thêm VITE_GOOGLE_CLIENT_ID, VITE_API_BASE_URL

# 4. Code mẫu
# 4.1. Env + Zod
// src/lib/env.ts
import { z } from "zod";

const envSchema = z.object({
  // Chỉ là origin, KHÔNG kèm /api/v1 (apiClient tự ghép)
  VITE_API_BASE_URL: z.string().url().default("http://localhost:8081"),
  VITE_GOOGLE_CLIENT_ID: z.string().optional(),
  VITE_ENABLE_MOCK_DATA: z.enum(["true", "false"]).default("false"),
});

export const env = envSchema.parse({
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  VITE_GOOGLE_CLIENT_ID: import.meta.env.VITE_GOOGLE_CLIENT_ID,
  VITE_ENABLE_MOCK_DATA: import.meta.env.VITE_ENABLE_MOCK_DATA,
});

export const isMockEnabled = env.VITE_ENABLE_MOCK_DATA === "true";
export const isGoogleEnabled = Boolean(env.VITE_GOOGLE_CLIENT_ID);
// app/vite-env.d.ts (bổ sung)
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_GOOGLE_CLIENT_ID?: string;
  readonly VITE_ENABLE_MOCK_DATA?: "true" | "false";
}
interface ImportMeta {
  readonly env: ImportMetaEnv;
}

# 4.2. apiClient chuẩn /api/v1
// src/services/apiClient.ts
export const API_PREFIX = "/api/v1";
const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  token?: string;
  body?: unknown;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const { token, headers, body, ...rest } = options;
  const url = `${BASE_URL}${API_PREFIX}${path.startsWith("/") ? path : `/${path}`}`;

  const response = await fetch(url, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers as Record<string, string> | undefined),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 204) {
    return { success: true };
  }

  const payload = (await response.json().catch(() => null)) as
    | ApiResponse<T>
    | { message?: string; error?: string }
    | null;

  const message =
    (payload && "message" in payload && payload.message) ||
    (payload && "error" in payload && payload.error) ||
    `HTTP ${response.status}`;

  if (!response.ok) {
    throw new ApiError(response.status, message, payload);
  }

  if (payload && "success" in payload) {
    if (!payload.success) throw new ApiError(response.status, message, payload);
    return payload as ApiResponse<T>;
  }

  return { success: true, data: payload as T };
}

/** Dùng khi chỉ cần data, lỗi ném ApiError để React Query bắt. */
export async function apiData<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const res = await apiRequest<T>(path, options);
  return res.data as T;
}

# 4.3. Map role 2 chiều
// src/utils/roles.ts
export type AppRole = "admin" | "teacher" | "student";
export type BackendRole = "Admin" | "Lecturer" | "Student";

export function toAppRole(raw?: string | null): AppRole {
  const value = (raw ?? "").trim().toLowerCase();
  if (value === "admin" || value === "administrator" || value === "quản trị viên") return "admin";
  if (value === "lecturer" || value === "teacher" || value === "giảng viên") return "teacher";
  return "student";
}

export function toBackendRole(role: AppRole): BackendRole {
  if (role === "admin") return "Admin";
  if (role === "teacher") return "Lecturer";
  return "Student";
}

export function roleLabel(role: AppRole): string {
  return role === "admin" ? "Quản trị viên" : role === "teacher" ? "Giảng viên" : "Sinh viên";
}

# 4.4. authService gọi Google thật
// src/services/authService.ts (rút gọn phần Google)
import { API_ENDPOINTS, ApiError, apiRequest } from "@src/services/apiClient";
import { toAppRole } from "@src/utils/roles";
import type { ApiResponse, User } from "@src/types";

interface BackendLoginPayload {
  user: {
    userId: number;
    username: string;
    email: string;
    fullName: string;
    role: "Admin" | "Lecturer" | "Student";
    department?: string;
    identifierCode?: string;
    phoneNumber?: string;
    avatarUrl?: string;
  };
  token?: string;
  accessToken?: string;
}

function normalizeSession(payload: BackendLoginPayload): User {
  const u = payload.user;
  return {
    id: String(u.userId),
    username: u.username,
    fullName: u.fullName,
    role: toAppRole(u.role),
    roleTitle: u.role === "Admin" ? "Quản trị viên" : u.role === "Lecturer" ? "Giảng viên" : "Sinh viên",
    email: u.email,
    phone: u.phoneNumber ?? "",
    code: u.identifierCode ?? String(u.userId),
    department: u.department ?? "",
    avatarUrl: u.avatarUrl,
    token: payload.token ?? payload.accessToken ?? "",
    provider: "google",
    sessionVerified: true,
    authenticatedAt: Date.now(),
    sessionVersion: AUTH_SESSION_VERSION,
    lastLogin: formatLoginTime(),
  };
}

export class AuthService {
  async loginWithGoogle(input: {
    credential: string;
    role?: "admin" | "teacher" | "student";
  }): Promise<ApiResponse<User>> {
    try {
      const res = await apiRequest<BackendLoginPayload>(API_ENDPOINTS.auth.google, {
        method: "POST",
        body: {
          credential: input.credential,
          role: input.role ? toBackendRoleInput(input.role) : undefined,
        },
      });

      if (!res.success || !res.data) {
        return { success: false, message: res.message ?? "Xác thực Google thất bại." };
      }

      const user = normalizeSession(res.data);
      this.setCurrentUser(user);
      return { success: true, message: res.message ?? "Đăng nhập Google thành công!", data: user };
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 400) {
          return { success: false, message: "Tài khoản đang bị tạm khóa. Vui lòng liên hệ Quản trị viên." };
        }
        if (error.status === 401) {
          return { success: false, message: "Email Google chưa được đăng ký hoặc không hợp lệ." };
        }
        return { success: false, message: error.message };
      }
      return { success: false, message: "Không kết nối được máy chủ xác thực Google." };
    }
  }
}
// helper nhỏ, có thể đặt trong utils/roles.ts
function toBackendRoleInput(role: "admin" | "teacher" | "student") {
  return role === "admin" ? "Admin" : role === "teacher" ? "Lecturer" : "Student";
}

# 4.5. Google OAuth Provider + nút giữ nguyên giao diện
pnpm add @react-oauth/google
// src/app/GoogleAuthProvider.tsx
import { GoogleOAuthProvider } from "@react-oauth/google";
import type { ReactNode } from "react";
import { env } from "@src/lib/env";

export function GoogleAuthProvider({ children }: { children: ReactNode }) {
  if (!env.VITE_GOOGLE_CLIENT_ID) return <>{children}</>;
  return (
    <GoogleOAuthProvider clientId={env.VITE_GOOGLE_CLIENT_ID} locale="vi">
      {children}
    </GoogleOAuthProvider>
  );
}
// app/root.tsx – bọc trong AppProviders
<AppProviders queryClient={queryClient} sessionBypass disableWebMcp>
  <GoogleAuthProvider>
    <LanguageProvider>
      <AuthProvider>
        <NotificationProvider>
          <AppLayout><Outlet /></AppLayout>
        </NotificationProvider>
      </AuthProvider>
    </LanguageProvider>
  </GoogleAuthProvider>
</AppProviders>
// src/features/auth/components/GoogleLoginButton.tsx
import { GoogleLogin } from "@react-oauth/google";
import { useState } from "react";
import { useAuth } from "@src/hooks/useAuth";
import { GoogleIcon } from "@src/components/icons/LoginIcons";

export function GoogleLoginButton({
  onSuccess,
  onError,
}: {
  onSuccess: () => void;
  onError: (message: string) => void;
}) {
  const { loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);

  return (
    <GoogleLogin
      onSuccess={async (credentialResponse) => {
        if (!credentialResponse.credential) {
          onError("Google không trả về credential.");
          return;
        }
        setLoading(true);
        // Có thể truyền role đang chọn nếu BE cần; không thì bỏ.
        const res = await loginWithGoogle({ credential: credentialResponse.credential });
        setLoading(false);
        if (res.success && res.data) onSuccess();
        else onError(res.message ?? "Xác thực Google thất bại.");
      }}
      onError={() => onError("Không thể kết nối Google. Vui lòng thử lại.")}
      // Giữ nguyên nút custom .google-login-btn hiện tại
      render={({ onClick, disabled }) => (
        <button
          type="button"
          className="google-login-btn"
          style={{ width: "100%" }}
          onClick={onClick}
          disabled={disabled || loading}
        >
          <GoogleIcon />
          {loading ? "Đang xác thực Google..." : "Đăng nhập với Google (@vju.edu.vn)"}
        </button>
      )}
    />
  );
}
AuthContext đổi thành:

loginWithGoogle: (input: { credential: string; role?: AppRole }) => Promise<ApiResponse<User>>;

# 4.6. Route guard theo đăng nhập + vai trò + quyền
// src/features/auth/guards/RequireAuth.tsx
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { useAuth } from "@src/hooks/useAuth";
import type { AppRole } from "@src/utils/roles";

export function RequireAuth({
  children,
  roles,
}: {
  children: ReactNode;
  roles?: AppRole[];
}) {
  const { currentUser, isHydrated } = useAuth();
  const location = useLocation();

  if (!isHydrated) {
    return <div className="auth-loading">Đang kiểm tra phiên đăng nhập…</div>;
  }

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && !roles.includes(currentUser.role)) {
    return <Navigate to="/forbidden" replace />;
  }

  return <>{children}</>;
}
// app/routes/_app.tsx
import { Outlet } from "react-router";
import { AppLayout } from "@src/components/layout/AppShell";
import { RequireAuth } from "@src/features/auth/guards/RequireAuth";

export default function ProtectedLayout() {
  return (
    <RequireAuth>
      <AppLayout>
        <Outlet />
      </AppLayout>
    </RequireAuth>
  );
}
// app/routes/_app.accounts.tsx
import { RequireAuth } from "@src/features/auth/guards/RequireAuth";
import { AccountsPage } from "@src/features/accounts/pages/AccountsPage";

export default function AccountsRoute() {
  return (
    <RequireAuth roles={["admin"]}>
      <AccountsPage />
    </RequireAuth>
  );
}
// src/components/auth/Can.tsx – chặn action theo permissionService
import type { ReactNode } from "react";
import { usePermissions } from "@src/hooks/usePermissions";
import type { PermissionModuleKey } from "@src/types";

export function Can({
  module,
  action,
  children,
  fallback = null,
}: {
  module: PermissionModuleKey;
  action: "create" | "edit" | "delete";
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const { can } = usePermissions();
  return can(module, action) ? <>{children}</> : <>{fallback}</>;
}
// src/hooks/usePermissions.ts
export function usePermissions(user: User | null) {
  const getModulePermission = (module: PermissionModuleKey) =>
    user ? getEffectiveModulePermission(user.role, module, user.code, user.email) : { create: false, edit: false, delete: false };

  return {
    getModulePermission,
    can: (module: PermissionModuleKey, action: "create" | "edit" | "delete") =>
      getModulePermission(module)[action],
  };
}

# 4.7. Module mẫu chuẩn: student-research / projects
// src/features/projects/schemas/project.schema.ts
import { z } from "zod";

export const projectStatusSchema = z.enum([
  "DangKyMoi",
  "DangThucHien",
  "DaNop",
  "CanChinhSua",
  "DaNghiemThu",
]);

export const projectSchema = z
  .object({
    projectCode: z.string().trim().min(1, "Mã đề tài là bắt buộc"),
    projectTitle: z.string().trim().min(1, "Tên đề tài là bắt buộc"),
    projectType: z.string().trim().min(1, "Loại đề tài là bắt buộc"),
    leadResearcherId: z.number().int().positive("Chủ nhiệm không hợp lệ"),
    startDate: z.string().date("Ngày bắt đầu không hợp lệ"),
    endDate: z.string().date("Ngày kết thúc không hợp lệ"),
    hostingUnit: z.string().optional(),
    researchField: z.string().optional(),
    status: projectStatusSchema.optional(),
  })
  .refine((d) => d.endDate >= d.startDate, {
    path: ["endDate"],
    message: "Ngày kết thúc phải ≥ ngày bắt đầu (BR-07)",
  });

export type ProjectInput = z.infer<typeof projectSchema>;
// src/features/projects/api/projectApi.ts
import { apiData, apiRequest, type PageResponse } from "@src/services/apiClient";

export interface ProjectDto {
  projectId: number;
  projectCode: string;
  projectTitle: string;
  projectType: string;
  status: string;
  startDate: string;
  endDate: string;
  leadResearcherId: number;
  leadResearcherName?: string;
  hostingUnit?: string;
  researchField?: string;
}

export interface ProjectFilters {
  page?: number;
  size?: number;
  keyword?: string;
  status?: string;
  projectType?: string;
}

export const projectApi = {
  list: (filters: ProjectFilters = {}) => {
    const qs = new URLSearchParams(
      Object.entries(filters)
        .filter(([, v]) => v !== undefined && v !== "")
        .map(([k, v]) => [k, String(v)]),
    );
    return apiData<PageResponse<ProjectDto>>(`/projects?${qs.toString()}`);
  },

  create: (dto: ProjectInput) =>
    apiRequest<ProjectDto>("/projects", { method: "POST", body: dto }),

  update: (id: number, dto: Partial<ProjectInput>) =>
    apiRequest<ProjectDto>(`/projects/${id}`, { method: "PUT", body: dto }),

  submit: (id: number) =>
    apiRequest<ProjectDto>(`/projects/${id}/submit`, { method: "POST" }),

  remove: (id: number) =>
    apiRequest<void>(`/projects/${id}`, { method: "DELETE" }),
};
// src/features/projects/hooks/useProjects.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { projectApi, type ProjectFilters } from "../api/projectApi";
import type { ProjectInput } from "../schemas/project.schema";

export function useProjects(filters: ProjectFilters) {
  return useQuery({
    queryKey: ["projects", filters],
    queryFn: () => projectApi.list(filters),
    staleTime: 30_000,
  });
}

export function useProjectMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ["projects"] });

  const create = useMutation({
    mutationFn: (dto: ProjectInput) => projectApi.create(dto),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: Partial<ProjectInput> }) =>
      projectApi.update(id, dto),
    onSuccess: invalidate,
  });

  const submit = useMutation({
    mutationFn: (id: number) => projectApi.submit(id),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id: number) => projectApi.remove(id),
    onSuccess: invalidate,
  });

  return { create, update, submit, remove };
}
// src/features/projects/pages/StudentResearchPage.tsx (rút gọn)
export function StudentResearchPage() {
  const { currentUser } = useAuth();
  const { can } = usePermissions(currentUser);
  const [filters, setFilters] = useState<ProjectFilters>({ page: 0, size: 10 });
  const { data, isLoading } = useProjects(filters);
  const { submit, remove } = useProjectMutations();

  const canCreate = can("student-research", "create");
  const canEdit = can("student-research", "edit");

  return (
    <ProjectTable
      loading={isLoading}
      rows={data?.content ?? []}
      canCreate={canCreate}
      canEdit={(row) =>
        canEdit && row.status !== "DaNghiemThu" && currentUser?.role !== "student"
          ? true
          : canEdit && row.status !== "DaNop" && row.status !== "DaNghiemThu"
      }
      canDelete={can("student-research", "delete")}
      onSubmit={(id) => submit.mutate(id)}
      onDelete={(id) => remove.mutate(id)}
      onFilterChange={setFilters}
    />
  );
}
Với Sinh viên, backend đã trả đúng bản ghi của chính họ; FE không tự lọc theo tên nữa (tránh sai lệch dữ liệu). Nếu BE chưa lọc, thêm ownerId vào query và để BE xử lý.

# 4.8. Cột Đăng ký tham dự cho Conference
// src/types/domain.ts
export type ConferenceRegistration = "register" | "registered" | "declined";

export interface ConferenceRecord {
  stt: string;
  conferenceId?: number;
  conference: string;
  organizer?: string;
  deadline: string;
  eventDates: string;
  location: string;
  field: string;
  status: "open" | "upcoming" | "ended";
  statusText: string;
  registrationStatus: ConferenceRegistration;
  notes?: string;
}
// src/features/conferences/pages/ConferencesPage.tsx – cột mới
{
  key: "registration",
  header: t.conference.colRegistration,
  render: (conf) => {
    const label =
      conf.registrationStatus === "registered"
        ? t.statuses.registered
        : conf.registrationStatus === "declined"
          ? t.statuses.declined
          : t.statuses.register;

    const next: ConferenceRegistration =
      conf.registrationStatus === "register"
        ? "registered"
        : conf.registrationStatus === "registered"
          ? "declined"
          : "register";

    return (
      <button
        type="button"
        className={`badge-tag-status ${
          conf.registrationStatus === "registered"
            ? "badge-tag-status--success"
            : conf.registrationStatus === "declined"
              ? "badge-tag-status--danger"
              : "badge-tag-status--warning"
        }`}
        onClick={(e) => {
          e.stopPropagation();
          void conferenceService.updateRegistration(conf.conferenceId!, next);
        }}
      >
        {label}
      </button>
    );
  },
  csvValue: (conf) => conf.registrationStatus,
}
// src/services/conferenceService.ts
export const conferenceService = {
  list: (params?: string) => apiData<ConferenceRecord[]>(`/conferences?${params ?? ""}`),
  create: (dto: Omit<ConferenceRecord, "stt">) =>
    apiRequest<ConferenceRecord>("/conferences", { method: "POST", body: dto }),
  update: (id: number, dto: Partial<ConferenceRecord>) =>
    apiRequest<ConferenceRecord>(`/conferences/${id}`, { method: "PUT", body: dto }),
  updateRegistration: (id: number, status: ConferenceRegistration) =>
    apiRequest<void>(`/conferences/${id}/registration`, { method: "PATCH", body: { status } }),
  remove: (id: number) =>
    apiRequest<void>(`/conferences/${id}`, { method: "DELETE" }),
};

# 5. .env.example + cấu hình Google Cloud Console
#.env.example
#Origin Backend (KHÔNG kèm /api/v1). Ví dụ Spring Boot chạy cổng 8081.
VITE_API_BASE_URL=http://localhost:8081

#Google OAuth 2.0 Web Client ID
VITE_GOOGLE_CLIENT_ID=xxxxxxxxxxxx-xxxxxxxxxxxxxxxx.apps.googleusercontent.com

#Chỉ bật mock ở local demo. Production để false.
VITE_ENABLE_MOCK_DATA=false
Cấu hình Google Cloud Console

Vào APIs & Services → OAuth consent screen:
User type: External (nếu dùng tài khoản @vju.edu.vn, có thể chọn Internal nếu là Google Workspace).
Thêm email test vào Test users khi app còn ở chế độ Testing.
Vào APIs & Services → Credentials → Create credentials → OAuth client ID:
Application type: Web application.
Authorized JavaScript origins:
http://localhost:5173
http://localhost:8080
http://127.0.0.1:5173
http://127.0.0.1:8080
Authorized redirect URIs (chỉ cần nếu dùng flow redirect/auth-code; popup One Tap chỉ cần origins):
http://localhost:5173
http://localhost:8080
Copy Client ID vào VITE_GOOGLE_CLIENT_ID, restart dev server.
Nếu Backend cần verify ID token, cấu hình GOOGLE_CLIENT_ID ở BE và xác thực chữ ký JWT với Google public keys (https://www.googleapis.com/oauth2/v3/certs).
Cảnh báo cổng: BA ghi Backend Spring Boot cổng 8080, nhưng frontend hiện cũng chạy 8080. Đổi một bên: ví dụ Backend 8081 + VITE_API_BASE_URL=http://localhost:8081, hoặc frontend 5173.

# 6. Giả định & điểm cần BE xác nhận
#	Giả định	Nếu khác, sửa ở đâu
1	POST /api/v1/auth/google nhận { credential, role? } (Google ID token) và trả { success, message, data: { user, token } }	authService.loginWithGoogle
2	BE trả ApiResponse<T> với success/message/data	apiClient.apiRequest
3	Role BE là Admin / Lecturer / Student	utils/roles.ts
4	Auth dùng Bearer token, không phải httpOnly cookie	apiClient + authService
5	POST /api/v1/projects dùng field projectCode/projectTitle/leadResearcherId	projectApi mapper
6	Phân trang BE trả content/page/size/totalElements/totalPages	PageResponse
7	Đăng ký hội thảo là PATCH /api/v1/conferences/{id}/registration { status }	conferenceService.updateRegistration
8	BE đã bỏ hoặc không trả certificate	Xóa service/type tương ứng
9	BE có CORS cho origin FE	application.properties / WebMvcConfigurer
Bảo mật token: hiện authService lưu cả user + token vào localStorage và sessionStorage — không an toàn với XSS. Khuyến nghị:

Ưu tiên httpOnly cookie do BE set sau login.
Nếu buộc Bearer: giữ access token in-memory, refresh token trong httpOnly cookie; không lưu token dài hạn ở localStorage.
SSR guard: React Router 8 chạy loader phía server, nơi không có localStorage. Nếu dùng Bearer token, guard phải chạy client (như RequireAuth trên) và thêm HydrateFallback. Nếu dùng cookie, có thể guard ngay trong loader với fetch(..., { credentials: "include" }).

# 7. Lộ trình thực hiện & checklist test
Phase 1 – Dọn dẹp (1 buổi)

Xóa certificate toàn bộ (mục 3.1) → pnpm typecheck.
Chuẩn hóa apiClient sang /api/v1, đổi tên service.
Map role 2 chiều + usePermissions.
Phase 2 – Google OAuth (1 buổi)

pnpm add @react-oauth/google, thêm provider.
Thay nút Google trong LoginPage bằng GoogleLoginButton.
Test 3 case: 200 → dashboard; 400 → “Tài khoản bị tạm khóa”; 401 → “Email chưa đăng ký”.
Phase 3 – Conference + Accounts

Thêm registrationStatus + cột + i18n 3 ngôn ngữ.
Accounts: stats, khóa/mở khóa, phân quyền chi tiết, chặn tự khóa Admin.
Phase 4 – Refactor feature-based

Di chuyển từng page vào src/features/<module>/pages.
Chuyển useCrud sang useQuery/useMutation.
Tạo route module trong app/routes, guard theo role/quyền.
Checklist

pnpm typecheck / pnpm test / pnpm run build pass.
grep -ri certificate src app chỉ còn colEnglishCert/colItCert.
Student: không thấy accounts, không thấy nút thêm/sửa/xóa publications, chỉ thấy đề tài của mình.
Lecturer: chỉ thấy đề tài/công bố/hướng dẫn liên quan; khóa sửa khi Đã nghiệm thu.
Admin: thấy toàn bộ + quản trị tài khoản + phân quyền.
Conference: 3 trạng thái đăng ký hoạt động, Admin/GV thêm/sửa, Admin xóa.
Google: đăng nhập thật bằng tài khoản test, reload giữ phiên, logout xóa phiên về /login.
Không còn certificate trong menu, route, bundle.
Nếu bạn muốn, mình có thể áp dụng trực tiếp Phase 1 + Phase 2 vào repo hiện tại (xóa certificate, chuẩn hóa /api/v1, thêm Google OAuth provider/service/button, guard theo role) và chạy lại typecheck/test/build để xác nhận — chỉ cần bạn xác nhận payload thật của POST /api/v1/auth/google (credential hay email) và cổng Backend local.


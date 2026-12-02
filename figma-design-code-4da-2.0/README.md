# Hệ thống Quản lý KH&CN - Trường Đại học Việt Nhật

Ứng dụng quản lý khoa học công nghệ (KH&CN) với giao diện đa ngôn ngữ
VI / EN / JA.

## Chạy dự án

```bash
cp .env.example .env
corepack enable
pnpm install
pnpm dev
```

Các lệnh chính:

```bash
pnpm dev        # chạy development server
pnpm build      # build production
pnpm start      # chạy bản build
pnpm typecheck  # kiểm tra TypeScript
pnpm test       # chạy unit test
```

## Cấu trúc mã nguồn

```text
app/                    # React Router entry, root layout và route files
src/
  assets/               # Logo, hình ảnh và tài nguyên tĩnh
  components/
    auth/               # AuthGuard và các thành phần xác thực
    common/             # Button, Modal, Table, Chart, ...
    icons/              # Bộ icon dùng chung
    layout/             # AppShell, Header, Sidebar
  contexts/             # Auth, Language (VI/EN/JA), Notification
  hooks/                # useAuth, useCrud, useLanguage, useNotifications, ...
  i18n/                 # Từ điển dịch VI / EN / JA
  mocks/                # Dữ liệu mẫu (chỉ dùng khi chưa nối Backend)
  pages/                # Màn hình nghiệp vụ
  services/             # Lớp gọi API theo từng phân hệ
  styles/               # CSS và design tokens
  types/                # Kiểu dữ liệu dùng chung
  utils/                # Format ngày, xuất Excel, thống kê, phân quyền
server/                 # Plugin server, auth API và kết nối dữ liệu
drizzle/                # Schema và migration PostgreSQL
```

## Tích hợp Backend API

Toàn bộ giao diện chỉ giao tiếp với dữ liệu qua `src/services/`.

1. Khai báo `VITE_API_BASE_URL` trong `.env` (ví dụ
   `VITE_API_BASE_URL=http://localhost:8000`).
2. Endpoint được khai báo tập trung tại `src/services/apiClient.ts`.
3. Mỗi phân hệ có service riêng:
   - `authService` - đăng nhập, đăng xuất, đổi mật khẩu
   - `dashboardService` - thống kê, việc cần xử lý, giảng viên, tài khoản
   - `researchService` - khóa học, đề tài sinh viên, đề tài giảng viên,
     luận văn thạc sĩ / cử nhân, nghiên cứu sinh
   - `publicationService` - công bố khoa học, chứng nhận
   - `workshopService` - hội thảo quốc tế
   - `notificationService` - thông báo
   - `permissionService` - vai trò và quyền theo phân hệ
4. Các service trả về `ApiResponse<T>`:

   ```ts
   interface ApiResponse<T> {
     success: boolean;
     message?: string;
     data?: T;
   }
   ```

5. Khi `VITE_API_BASE_URL` được cấu hình, `useCrud` tự động tải dữ liệu từ
   API. Nếu không cấu hình, ứng dụng dùng dữ liệu mẫu trong `src/mocks/`
   thông qua `src/services/localData.ts`.

Để đổi Backend, chỉ cần sửa `apiClient` / các service tương ứng; không cần
sửa component hay màn hình nghiệp vụ.

## Luồng đăng nhập

- Ứng dụng luôn mở ở màn hình **"Đăng nhập hệ thống"**. `currentUser` mặc định
  là `null`; chỉ phiên do người dùng thực sự đăng nhập (có `sessionVersion`
  hiện tại) mới được khôi phục từ `localStorage`/`sessionStorage`.
- Mọi route nội bộ (`/`, `/dashboard`, `/projects`, ...) được bảo vệ bởi
  `AuthGuard`: khi chưa đăng nhập sẽ quay về `/` và không render Sidebar/Header.
- Đăng xuất xoá sạch phiên và đưa người dùng về màn hình đăng nhập ngay lập tức.
- `server/plugins/auth.ts` đặt `workspaceAppAudience: "public"` và `app/root.tsx`
  bật `sessionBypass` trên `AppProviders` để trang ứng dụng không bị chặn bởi
  `/sign-in` của framework; việc xác thực do `AuthGuard` của ứng dụng đảm nhiệm.
  Các route `/api` và `/_agent-native/*` vẫn được framework bảo vệ.

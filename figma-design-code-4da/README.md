# Hệ thống Quản lý Khoa học và Công nghệ - VJU QLKHCN (Frontend)

Giao diện người dùng của **Hệ thống Quản lý Khoa học và Công nghệ - VJU QLKHCN** (`QLKHCN`), là hệ thống quản lý nghiên cứu / học tập thuộc **Trường Đại học Việt Nam** (VJU).

Ứng dụng được xây dựng trên **React Router v8 (framework mode) + Nitro/H3 + Drizzle (PostgreSQL)** với **React 19 + TypeScript**, TanStack Query 5 và Tailwind CSS. Ứng dụng không dùng dữ liệu giả lập — *zero mock data*, dữ liệu thật từ database.

## 1. Tổng quan dự án

- **Tên hệ thống:** Hệ thống Quản lý Khoa học và Công nghệ - VJU QLKHCN (`QLKHCN`).
- **Mục đích:** Cung cấp giao diện người dùng cho hệ thống quản lý nghiên cứu / học tập / khoa học công nghệ của Trường Đại học Việt Nam (VJU).
- **Tech stack chính:** React Router v8 (framework mode) + Nitro/H3 + Drizzle (PostgreSQL); React 19; TypeScript; TanStack Query 5; Tailwind CSS.
- **Cách chạy / kiểm tra** (từ `package.json` của app):
  - `pnpm install` — cài đặt.
  - `pnpm dev` — chạy môi trường phát triển (`http://localhost:8080`).
  - `pnpm typecheck` — kiểm tra kiểu tĩnh.
  - `pnpm test` — chạy bộ kiểm thử.
  - `pnpm build` — đóng gói bản build production.

## 2. Cấu trúc thư mục tổng thể của dự án

```text
figma-design-code-4da/
├── actions/                        # Agent actions dùng chung cho UI + agent
├── app/                            # ⭐ TOÀN BỘ FRONTEND (React Router v8 + React 19 + TS)
├── data/                           # (runtime local)
├── docs/                           # api/, archi/, decisions/
├── drizzle/                        # schema, migrations, ...
├── public/                         # icons, manifest, favicon...
├── scripts/                        # migrate scripts
├── server/                         # security, services, routes api/v1, storage, db, plugins, bootstrap
└── tests/                          # architecture, i18n, api, backend integration tests
```

### Giải thích ngắn vai trò từng thư mục

- `actions/`: các thao tác (action) dùng cho agent AI (CRUD module, overview stats, navigate, ...).
- `app/`: toàn bộ frontend.
- `data/`: dữ liệu runtime cục bộ.
- `docs/`: tài liệu kỹ thuật (API, kiến trúc, quyết định).
- `drizzle/`: schema + migration CSDL.
- `public/`: tài nguyên tĩnh.
- `scripts/`: script hỗ trợ migration.
- `server/`: backend thật (security, services, routes API, storage, db, plugins, bootstrap).
- `tests/`: kiểm thử tự động.

## 3. Cấu trúc chi tiết Frontend bên trong `app/`

### 3.1 `app/` — React Router v8 (React 19 + TypeScript)

```text
app/
├── api/                            # Client API theo domain: accounts, attachments, auth, modules, notifications, statistics
├── components/                     # UI theo domain
│   ├── ChatComposerContext.tsx
│   ├── dashboard/                  # DashboardPage, OverviewStatsPanel, dashboard-icons
│   │   └── modals/                 # ChangePassword, LogoutConfirm, NotificationDetail, PermissionMatrix, Profile, Supplement
│   ├── layout/                     # Layout, PortalHeader, PortalSidebar, SceneBackdrop
│   ├── login/                      # LoginPage, LoginBackdrop, login-constants, login-icons, CredentialsStep, RecoverySteps
│   ├── academic/                   # AcademicModuleView
│   ├── accounts/                   # AccountsModuleView
│   ├── shared/                     # shared/table (TableList, TablePagination, TableDetailCard, TableExportMenu)
│   │                              #   + shared/modals (ModalForm, DeleteConfirm, AttachmentPreviewModal)
│   └── ui/                         # primitive re-export từ @agent-native/toolkit
├── config/                         # navigation.ts
├── design-system.ts                # design system seam
├── entry.client.tsx / entry.server.tsx
├── forms/                          # module form configs & schemas (module-registry, module-schema.types, form-field-meta)
├── global.css                      # base styles
├── hooks/                          # useSession, useModuleCrud, useNotifications, useOverviewStats, useNavigationState
├── i18n/                           # VI/EN/JA translations & types
├── lib/                            # api/, app-config.ts, attachment.ts, chat-home-thread.ts, errors.ts, tab-id.ts, utils.ts
├── providers/                      # I18nContext.tsx
├── routes/                         # _index.tsx
├── root.tsx / routes.ts
├── styles/                         # base/, layouts/, pages/
├── types/                          # auth, common, module, notification, permission
└── vite-env.d.ts
```

### Mô tả ngắn chức năng từng nhóm trong `app/`

- **`app/api/`**: lớp client gọi REST API phía Frontend theo từng domain.
- **`app/components/`**: UI theo domain (`dashboard`, `layout`, `login`, `academic`, `accounts`, `shared`, `ui`).
- **`app/forms/`**: cấu hình biểu mẫu + schema + quy tắc required/optional.
- **`app/hooks/`**: custom hook quản lý state/tương tác (session, CRUD module, notifications, overview stats, navigation).
- **`app/i18n/`**: bộ dịch đa ngôn ngữ VI/EN/JA.
- **`app/lib/`**: tiện ích nền (API client, errors, attachment, chat-home-thread, ...).
- **`app/providers/`**: context provider (I18nContext).
- **`app/routes/` + `app/routes.ts` + `app/root.tsx`**: định tuyến + entry React.
- **`app/styles/`**: style theo lớp (`base`, `layouts`, `pages`).
- **`app/types/`**: kiểu dữ liệu TypeScript cho client.

## 4. Backend / Kiến thức khác

- `server/`: backend thật (security, services, routes API `api/v1`, storage, db, plugins, bootstrap).
- `actions/`: agent actions.
- `drizzle/`: schema + migration CSDL.
- `tests/`: kiểm thử.

## 5. Chạy & kiểm tra

```bash
pnpm install
pnpm dev          # http://localhost:8080
pnpm typecheck
pnpm test
pnpm build
```

## 6. Gates chất lượng (architecture gates)

- Mỗi file ≤ 400 dòng (app/ + server/).
- Zero mock data / localStorage CRUD.
- Zero hardcoded hex / off-palette Tailwind trong UI.
- i18n + form metadata tests.

## 7. Ghi chú

- Routing nằm ở `app/routes/_index.tsx` + `app/routes.ts` (flatRoutes).
- Styles được tổ chức thành 3 lớp: `base`, `layouts`, `pages`.
- Component chia nhỏ theo domain: `dashboard`, `layout`, `login`, `academic`, `accounts`, `shared`, `ui`.

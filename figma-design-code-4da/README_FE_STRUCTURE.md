# VJU Club Frontend — Cấu trúc Thư mục FE

Giao diện người dùng của Hệ thống Quản lý CLB Sinh viên Trường Đại học Việt Nhật (`QLKHCN` / VJU), xây dựng trên **React Router v8 (framework mode) + Nitro/H3 + Drizzle (PostgreSQL)** với **React 19 + TypeScript**, TanStack Query 5 và Tailwind CSS. Ứng dụng không dùng dữ liệu giả lập — *zero mock data*, dữ liệu thật từ database.

## Kiến trúc Thư mục

```text
figma-design-code-4da/
├── app/                        # ⭐ Frontend (React Router v8 + React 19 + TS)
│   ├── api/                    # Client API theo domain: accounts, attachments, auth, modules, notifications, statistics
│   ├── components/             # UI theo domain
│   │   ├── dashboard/         # DashboardPage, OverviewStatsPanel, dashboard-icons
│   │   │   └── modals/        # ChangePassword, LogoutConfirm, NotificationDetail, PermissionMatrix, Profile, Supplement
│   │   ├── layout/            # Layout, PortalHeader, PortalSidebar, SceneBackdrop
│   │   ├── login/             # LoginPage, LoginBackdrop, CredentialsStep, RecoverySteps, login-*
│   │   ├── academic/          # AcademicModuleView
│   │   ├── accounts/          # AccountsModuleView
│   │   ├── shared/            # shared/table (TableList, TablePagination, TableDetailCard, TableExportMenu)
│   │   │                      #   + shared/modals (ModalForm, DeleteConfirm, AttachmentPreviewModal)
│   │   └── ui/                 # primitive re-export từ @agent-native/toolkit
│   ├── config/                 # navigation.ts
│   ├── design-system.ts       # design system seam
│   ├── entry.client.tsx / entry.server.tsx
│   ├── forms/                  # module form configs & schemas (module-registry, module-schema.types, form-field-meta)
│   ├── global.css              # base styles (@source ...)
│   ├── hooks/                  # useSession, useModuleCrud, useNotifications, useOverviewStats, useNavigationState
│   ├── i18n/                   # VI/EN/JA translations & types
│   ├── lib/                    # api client, errors, attachment, chat-home-thread, ...
│   ├── providers/              # I18nContext
│   ├── root.tsx                # React root + global stylesheet
│   ├── routes.ts               # flatRoutes config
│   ├── routes/                 # _index.tsx
│   ├── styles/                 # base/ (global.css, tokens.css), layouts/ (portal-*.css), pages/ (login*.css, dashboard.css)
│   ├── types/                  # auth/module/notification/permission types
│   └── vite-env.d.ts
├── actions/                    # Agent actions (module CRUD, overview stats, hello, navigate, ...)
├── server/                     # Backend thật (security, services, routes api/v1, storage, db, plugins, bootstrap, ...)
├── tests/                      # Architecture / i18n / api / backend integration tests
├── drizzle/                    # Drizzle schema + migrations
├── docs/                       # API, architecture, decisions docs
├── scripts/                    # migration scripts
└── ...các file cấu hình (package.json, vite, tsconfig, ...)
```

## Chạy Môi trường Phát triển

```bash
pnpm install
pnpm dev          # dev server chạy tại http://localhost:8080
```

## Các Lệnh Kiểm định Chất lượng

| Lệnh | Ý nghĩa |
|---|---|
| `pnpm typecheck` | Kiểm tra kiểu tĩnh TypeScript (`agent-native typecheck`) |
| `pnpm test` | Chạy `37` bài kiểm thử (architecture gates, i18n, api contract, backend integration) |
| `pnpm build` | Đóng gói bản dựng Production (`agent-native build`) |

## Gates chất lượng (architecture gates)

- Mỗi file ≤ 400 dòng (app/ + server/).
- Zero mock data / localStorage CRUD.
- Zero hardcoded hex / off-palette Tailwind trong UI.
- i18n + form metadata tests.

## Ghi chú

- Routing nằm ở `app/routes/_index.tsx` + `app/routes.ts` (flatRoutes).
- Styles được tổ chức thành 3 lớp: `base`, `layouts`, `pages`.
- Component chia nhỏ theo domain: `dashboard`, `layout`, `login`, `academic`, `accounts`, `shared`, `ui`.

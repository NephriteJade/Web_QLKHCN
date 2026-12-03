# Hệ thống Quản lý KH&CN - Trường Đại học Việt Nhật (QLKHCN) — Cấu trúc Thư mục Frontend

Giao diện người dùng của **Hệ thống Quản lý KH&CN - Trường Đại học Việt Nhật** (`QLKHCN`), là hệ thống quản lý nghiên cứu / học tập thuộc **Trường Đại học Việt Nhật** (VJU).

Ứng dụng được xây dựng trên **React Router v8 (framework mode) + Nitro/H3 + Drizzle (PostgreSQL)** với **React 19 + TypeScript**, TanStack Query 5 và Tailwind CSS. Ứng dụng không dùng dữ liệu giả lập — *zero mock data*, dữ liệu thật từ database.

## Kiến trúc Thư mục

```text
figma-design-code-4da/
├── actions/                        # Agent actions dùng chung cho UI + agent
├── app/                            # ⭐ TOÀN BỘ FRONTEND (React Router v8 + React 19 + TS)
├── data/                           # (runtime local)
├── docs/                           # api/, archi/, decisions/
├── drizzle/                        # schema, migrations, ...
├── public/                         # icons, manifest, favicon...
├── scripts/                        # migrate scripts
├── server/                         # security, services, routes api/v1, storage, db, ...
└── tests/
```

### Phân cấp vai trò trong FE (`app/`)

- `app/api/` — client gọi API theo domain (accounts, attachments, auth, modules, notifications, statistics).
- `app/components/` — UI theo domain:
  - `dashboard/` (kèm `modals/` cho các modal).
  - `layout/`, `login/`, `academic/`, `accounts/`, `shared/` (kèm `table/` + `modals/`), `ui/`.
- `app/forms/`, `app/hooks/`, `app/i18n/`, `app/lib/`, `app/providers/`, `app/routes/`, `app/styles/`, `app/types/`, `app/config/`, `app/design-system.ts`, `app/root.tsx`, `app/routes.ts`, `app/entry.*`, `app/global.css`, `app/vite-env.d.ts`.

## Chạy & kiểm tra

```bash
pnpm install
pnpm dev          # http://localhost:8080
pnpm typecheck
pnpm test
pnpm build
```

## Gates chất lượng (architecture gates)

- Mỗi file ≤ 400 dòng (app/ + server/).
- Zero mock data / localStorage CRUD.
- Zero hardcoded hex / off-palette Tailwind trong UI.
- i18n + form metadata tests.

## Ghi chú

- Routing nằm ở `app/routes/_index.tsx` + `app/routes.ts` (flatRoutes).
- Styles được tổ chức thành 3 lớp: `base`, `layouts`, `pages`.
- Component chia nhỏ theo domain: `dashboard`, `layout`, `login`, `academic`, `accounts`, `shared`, `ui`.

# Kiến trúc Hệ thống — VJU Web_QLKHCN

Hệ thống Quản lý Khoa học & Công nghệ Trường Đại học Việt Nhật (`Web_QLKHCN`) được tái cấu trúc theo chuẩn phân tầng và cổng chất lượng của `club-basic-vju-frontend` trên nền tảng TypeScript (`React Router v8 + Nitro/H3 + Drizzle ORM / PostgreSQL`).

## 1. Sơ đồ Kiến trúc 3 Tầng

```mermaid
flowchart TB
    subgraph Client["Tầng Giao diện (app/ — React 19 + TanStack Query 5, <= 400 LOC/tệp)"]
        ROUTES["app/routes/ (Mỏng)"]
        UI["app/components/<domain>/ & shared/"]
        FORMS["app/forms/ (form-field-meta.ts + cấu hình cột/form)"]
        HOOKS["app/hooks/ (TanStack Query + Session + Workflow)"]
        API["app/api/ + app/lib/api/client.ts (X-XSRF-TOKEN + RFC 7807)"]
    end

    subgraph Server["Tầng Ứng dụng (server/ — Nitro H3 + @agent-native/core Actions)"]
        SEC["server/security/ (QLKHCN_SESSION HttpOnly + CSRF + RBAC)"]
        CTRL["server/routes/api/v1/ (Tham chiếu ApiPaths)"]
        SVC["server/services/ (auth, account, module-crud, notification, statistics, audit)"]
        ACT["actions/ (MCP / Agent-Native Tools đồng bộ DB)"]
    end

    subgraph Data["Tầng Lưu trữ (drizzle/ & server/storage/)"]
        DB[("PostgreSQL / PGlite (19 bảng Drizzle + migrations)")]
        FS[("Local Document Storage (data/uploads/ + SHA-256)")]
    end

    UI --> HOOKS --> API --> CTRL --> SEC --> SVC --> DB
    SVC --> FS
    ACT --> SVC
```

## 2. Nguyên tắc Bất biến

1. **Zero Mock Data trong UI:** Toàn bộ 12 phân hệ nghiệp vụ, thông báo, xác thực, đổi mật khẩu và phân quyền đọc/ghi trực tiếp qua REST `/api/v1/*` trên SQL (`drizzle/schema.ts`), không dùng `localStorage` để lưu dữ liệu nghiệp vụ.
2. **Giới hạn kích thước module (`≤ 400` dòng/tệp):** Kiểm định tự động bằng `tests/architecture-gates.test.ts`.
3. **Token màu chuẩn hoá & Form Metadata:** Không viết mã màu hex cứng trong `app/components/` hay `app/forms/`; sử dụng `app/styles/base/tokens.css` và `app/forms/form-field-meta.ts`.
4. **Hợp đồng API tập trung (`ApiPaths` + OpenAPI 3.1 + RFC 7807):** Kiểm định tự động qua `tests/api-contract.test.ts`.

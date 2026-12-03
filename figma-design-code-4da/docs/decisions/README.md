# Architecture Decision Records (ADRs) — VJU Web_QLKHCN

Các quyết định kiến trúc áp dụng theo chuẩn của `club-basic-vju-frontend`:

| Mã ADR | Nội dung | Áp dụng tại |
|---|---|---|
| ADR-001 | Phiên máy chủ lưu trên SQL (`user_sessions`), Cookie `HttpOnly` (`QLKHCN_SESSION`) + Double-Submit CSRF (`X-XSRF-TOKEN`), thu hồi phiên tức thời khi khoá/đổi mật khẩu | `server/security/session.ts`, `server/security/csrf.ts` |
| ADR-002 | Phân quyền RBAC 3 phạm vi (`GLOBAL > UNIT > SELF`) qua `role_permissions` & `user_permission_overrides` + kiểm tra sở hữu từng dòng | `server/security/rbac.ts`, `server/services/module-crud.service.ts` |
| ADR-003 | Hợp đồng API OpenAPI 3.1 (`openapi.yaml` + `catalog.yml`), hằng số tập trung `ApiPaths` và chuẩn lỗi RFC 7807 `ProblemDetail` chống dò ID | `docs/api/`, `server/common/api-paths.ts`, `server/common/api-error.ts` |
| ADR-004 | Giao diện module hoá `≤ 400` dòng/tệp, chuẩn hoá CSS tokens giữ bản sắc Figma VJU, form metadata tập trung và test cổng chất lượng tự động | `app/`, `tests/architecture-gates.test.ts` |

# Danh mục API — VJU Web_QLKHCN (`/api/v1`)

Tài liệu hợp đồng kép đối chiếu chéo giữa [`openapi.yaml`](openapi.yaml), [`catalog.yml`](catalog.yml) và [`server/common/api-paths.ts`](../../server/common/api-paths.ts) (kiểm định tự động qua `tests/api-contract.test.ts`).

| Nhóm | Số operations | Mô tả chính |
|---|---|---|
| Auth & Session | 9 | CSRF token, đăng nhập Credentials / Google VJU, OTP quên mật khẩu, đổi mật khẩu, đăng xuất |
| Profile & RBAC | 2 | Cập nhật hồ sơ cá nhân, đọc bảng quyền hiệu lực |
| Accounts & Permissions | 6 | Quản lý tài khoản, khóa/ẩn danh PII, ma trận phân quyền theo module |
| Academic Modules (`11` phân hệ) | 6 | CRUD chuẩn phân trang `{ items, total, offset, limit }` + quy trình Phê duyệt / Yêu cầu bổ sung |
| Notifications, Stats, Files, Audit | 7 | Thông báo workflow, thống kê KPI, tải lên/tải xuống minh chứng, nhật ký kiểm toán |

import { LoginPage } from "@src/pages/LoginPage";

export function meta() {
  return [
    { title: "Đăng nhập | Hệ thống Quản lý KH&CN - Trường Đại học Việt Nhật" },
    {
      name: "description",
      content:
        "Hệ thống Quản lý Khoa học Công nghệ - Trường Đại học Việt Nhật (VJU)",
    },
  ];
}

export default function ProtectedCatchAllRoute() {
  return <LoginPage />;
}

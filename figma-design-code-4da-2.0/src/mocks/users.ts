import type { Role, User } from "@src/types";

// Dữ liệu tài khoản mẫu cho từng vai trò (chỉ dùng khi người dùng đăng nhập offline/demo)
export const MOCK_USERS: Record<Role, User> = {
  admin: {
    id: "usr_admin_01",
    username: "admin",
    fullName: "TS. Nguyễn Hoàng Nam",
    role: "admin",
    roleTitle: "Quản trị viên hệ thống",
    email: "admin@vju.edu.vn",
    phone: "0912345678",
    code: "AD-001",
    department: "Ban Giám hiệu - Phòng Quản lý KH&CN",
    avatarUrl:
      "https://api.dicebear.com/7.x/initials/svg?seed=Nguyen%20Hoang%20Nam",
  },
  student: {
    id: "usr_student_01",
    username: "student",
    fullName: "Lê Văn Nam",
    role: "student",
    roleTitle: "Sinh viên",
    email: "nam.lv@vju.edu.vn",
    phone: "0987654321",
    code: "21020001",
    department: "Chương trình Kỹ thuật Máy tính - Khóa K68",
    avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=Le%20Van%20Nam",
  },
  teacher: {
    id: "usr_teacher_01",
    username: "teacher",
    fullName: "PGS. TS. Trần Thu Hương",
    role: "teacher",
    roleTitle: "Giảng viên",
    email: "huong.tt@vju.edu.vn",
    phone: "0901234567",
    code: "GV0012",
    department: "Khoa Công nghệ Thông tin & Truyền thông",
    avatarUrl:
      "https://api.dicebear.com/7.x/initials/svg?seed=Tran%20Thu%20Huong",
  },
};

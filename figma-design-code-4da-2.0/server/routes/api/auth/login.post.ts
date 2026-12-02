import { defineEventHandler, readBody } from "h3";

export default defineEventHandler(async (event) => {
  const body = ((await readBody(event).catch(() => ({}))) || {}) as Record<string, any>;
  const { role = "student", username = "", password = "" } = body;

  const cleanUsername = String(username).trim().toLowerCase();

  const roleTitles = {
    admin: "Quản trị viên hệ thống",
    teacher: "Giảng viên",
    student: "Sinh viên",
  };

  const defaultUsers = {
    admin: {
      id: "usr_admin_01",
      username: "admin",
      fullName: "TS. Nguyễn Hoàng Nam",
      role: "admin" as const,
      roleTitle: roleTitles.admin,
      email: "admin@vju.edu.vn",
      code: "AD-001",
      department: "Ban Giám hiệu - Phòng Quản lý KH&CN",
    },
    student: {
      id: "usr_student_01",
      username: "student",
      fullName: "Lê Văn Nam",
      role: "student" as const,
      roleTitle: roleTitles.student,
      email: "nam.lv@vju.edu.vn",
      code: "21020001",
      department: "Chương trình Kỹ thuật Máy tính - Khóa K68",
    },
    teacher: {
      id: "usr_teacher_01",
      username: "teacher",
      fullName: "PGS. TS. Trần Thu Hương",
      role: "teacher" as const,
      roleTitle: roleTitles.teacher,
      email: "huong.tt@vju.edu.vn",
      code: "GV0012",
      department: "Khoa Công nghệ Thông tin & Truyền thông",
    },
  };

  const target =
    defaultUsers[role as keyof typeof defaultUsers] || defaultUsers.student;

  if (password.length < 6) {
    return {
      success: false,
      message: "Mật khẩu phải từ 6 ký tự trở lên (Server validation)",
    };
  }

  const user = {
    ...target,
    username: cleanUsername || target.username,
    token: `vju_jwt_${Date.now()}`,
    lastLogin: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
  };

  return {
    success: true,
    message: "Đăng nhập thành công từ máy chủ (Server Verified)",
    data: user,
  };
});

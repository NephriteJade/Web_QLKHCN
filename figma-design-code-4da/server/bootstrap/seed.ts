import { count } from "drizzle-orm";
import { getDb, schema } from "../db";
import { MODULE_KEYS, type RoleKey } from "../common/api-paths";
import { DEFAULT_ROLE_PERMISSIONS } from "../security/rbac";
import { hashPassword } from "../security/crypto";
import {
  SEED_BACHELOR_THESES,
  SEED_CERTIFICATES,
  SEED_CONFERENCES,
  SEED_COURSES,
  SEED_FACULTY_PROFILES,
  SEED_FACULTY_TOPICS,
  SEED_MASTER_THESES,
  SEED_NOTIFICATIONS,
  SEED_OVERVIEW_TASKS,
  SEED_PHD_CANDIDATES,
  SEED_PUBLICATIONS,
  SEED_STUDENT_RESEARCH,
} from "./seed-records";

let seedPromise: Promise<void> | null = null;

async function runSeed(): Promise<void> {
  const db = getDb();
  const [existing] = await db.select({ total: count() }).from(schema.users);
  if (existing && Number(existing.total) > 0) {
    return;
  }

  const defaultPassHash = hashPassword("password123");

  await db
    .insert(schema.users)
    .values([
      {
        id: "usr_admin_01",
        stt: "01",
        username: "admin",
        code: "AD-001",
        email: "admin@vju.edu.vn",
        fullName: "TS. Nguyễn Hoàng Nam",
        passwordHash: defaultPassHash,
        role: "admin",
        roleTitle: "Quản trị viên",
        phone: "0912345678",
        department: "Ban Giám hiệu - Phòng Quản lý KH&CN",
        status: "active",
        avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=Nguyen%20Hoang%20Nam",
      },
      {
        id: "usr_teacher_01",
        stt: "02",
        username: "teacher",
        code: "GV0012",
        email: "huong.tt@vju.edu.vn",
        fullName: "PGS. TS. Trần Thu Hương",
        passwordHash: defaultPassHash,
        role: "teacher",
        roleTitle: "Giảng viên",
        phone: "0901234567",
        department: "Khoa Công nghệ Thông tin & Truyền thông",
        status: "active",
        avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=Tran%20Thu%20Huong",
      },
      {
        id: "usr_student_01",
        stt: "03",
        username: "student",
        code: "21020001",
        email: "nam.lv@vju.edu.vn",
        fullName: "Lê Văn Nam",
        passwordHash: defaultPassHash,
        role: "student",
        roleTitle: "Sinh viên",
        phone: "0987654321",
        department: "Chương trình Kỹ thuật Máy tính - Khóa K68",
        status: "active",
        avatarUrl: "https://api.dicebear.com/7.x/initials/svg?seed=Le%20Van%20Nam",
      },
      {
        id: "usr_teacher_02",
        stt: "04",
        username: "lethuha",
        code: "GV-002",
        email: "lethuha@vju.ac.vn",
        fullName: "Phó giáo sư Lê Thu Hà",
        passwordHash: defaultPassHash,
        role: "teacher",
        roleTitle: "Giảng viên",
        phone: "0902223344",
        department: "Nhóm Kỹ thuật môi trường",
        status: "active",
      },
      {
        id: "usr_teacher_03",
        stt: "05",
        username: "tranquochuy",
        code: "GV-003",
        email: "tranquochuy@vju.ac.vn",
        fullName: "Tiến sĩ Trần Quốc Huy",
        passwordHash: defaultPassHash,
        role: "teacher",
        roleTitle: "Giảng viên",
        phone: "0903334455",
        department: "Nhóm Khoa học dữ liệu",
        status: "active",
      },
    ])
    .onConflictDoNothing();

  const roleRows: (typeof schema.rolePermissions.$inferInsert)[] = [];
  for (const role of ["admin", "teacher", "student"] as RoleKey[]) {
    for (const moduleKey of MODULE_KEYS) {
      const p = DEFAULT_ROLE_PERMISSIONS[role][moduleKey];
      roleRows.push({
        id: `rp_${role}_${moduleKey}`,
        role,
        scope: p.scope,
        moduleKey,
        canCreate: p.create,
        canEdit: p.edit,
        canDelete: p.delete,
        canApprove: p.approve,
      });
    }
  }
  await db.insert(schema.rolePermissions).values(roleRows).onConflictDoNothing();

  await db.insert(schema.overviewTasks).values(SEED_OVERVIEW_TASKS).onConflictDoNothing();
  await db.insert(schema.courses).values(SEED_COURSES).onConflictDoNothing();
  await db.insert(schema.publications).values(SEED_PUBLICATIONS).onConflictDoNothing();
  await db.insert(schema.masterTheses).values(SEED_MASTER_THESES).onConflictDoNothing();
  await db.insert(schema.bachelorTheses).values(SEED_BACHELOR_THESES).onConflictDoNothing();
  await db.insert(schema.studentResearch).values(SEED_STUDENT_RESEARCH).onConflictDoNothing();
  await db.insert(schema.facultyTopics).values(SEED_FACULTY_TOPICS).onConflictDoNothing();
  await db.insert(schema.phdCandidates).values(SEED_PHD_CANDIDATES).onConflictDoNothing();
  await db.insert(schema.facultyProfiles).values(SEED_FACULTY_PROFILES).onConflictDoNothing();
  await db.insert(schema.certificates).values(SEED_CERTIFICATES).onConflictDoNothing();
  await db.insert(schema.conferences).values(SEED_CONFERENCES).onConflictDoNothing();
  await db.insert(schema.notifications).values(SEED_NOTIFICATIONS).onConflictDoNothing();
}

export function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

export function resetSeedPromiseForTests(): void {
  seedPromise = null;
}

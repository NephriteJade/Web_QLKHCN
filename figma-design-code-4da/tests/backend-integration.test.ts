import fs from "node:fs";
import path from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";
import { getDb } from "../server/db";
import { ensureSeeded } from "../server/bootstrap/seed";
import { ApiException } from "../server/common/api-error";
import { getEffectivePermissions, requirePermission } from "../server/security/rbac";
import type { Actor } from "../server/security/session";
import {
  createAccount,
  deleteOrAnonymizeAccount,
  listAccounts,
  saveUserPermissions,
} from "../server/services/account.service";
import {
  createModuleRecord,
  listModuleRecords,
  reviewModuleRecord,
} from "../server/services/module-crud.service";
import { getOverviewStatistics } from "../server/services/statistics.service";

const ADMIN_ACTOR: Actor = {
  userId: "usr_admin_01",
  username: "admin",
  code: "AD-001",
  email: "admin@vju.edu.vn",
  fullName: "TS. Nguyễn Hoàng Nam",
  role: "admin",
  roleTitle: "Quản trị viên",
  phone: "0912345678",
  department: "Ban Giám hiệu - Phòng Quản lý KH&CN",
  avatarUrl: null,
  sessionId: "test-admin-sess",
};

const STUDENT_ACTOR: Actor = {
  userId: "usr_student_01",
  username: "student",
  code: "21020001",
  email: "nam.lv@vju.edu.vn",
  fullName: "Lê Văn Nam",
  role: "student",
  roleTitle: "Sinh viên",
  phone: "0987654321",
  department: "Chương trình Kỹ thuật Máy tính - Khóa K68",
  avatarUrl: null,
  sessionId: "test-student-sess",
};

describe("Backend SQL, RBAC & Workflow Integration", () => {
  beforeAll(async () => {
    const db = getDb();
    const sqlPath = path.join(process.cwd(), "drizzle/migrations/0000_tiresome_typhoid_mary.sql");
    const ddl = fs.readFileSync(sqlPath, "utf8");
    for (const stmt of ddl.split("--> statement-breakpoint")) {
      const trimmed = stmt.trim();
      if (trimmed) await db.execute(sql.raw(trimmed));
    }
    await ensureSeeded();
  });

  it("seeds accounts and overview statistics cleanly in SQL", async () => {
    const accounts = await listAccounts(ADMIN_ACTOR);
    expect(accounts.length).toBeGreaterThanOrEqual(5);

    const stats = await getOverviewStatistics();
    expect(stats.topicsTotal).toBeGreaterThanOrEqual(46);
    expect(stats.publicationsTotal).toBeGreaterThanOrEqual(128);
  });

  it("enforces RBAC permissions and student-research workflow approval", async () => {
    await expect(requirePermission(STUDENT_ACTOR, "publications", "create")).rejects.toThrow(
      ApiException,
    );

    const created = await createModuleRecord(STUDENT_ACTOR, "student-research", {
      topicName: "Nghiên cứu kiểm thử tự động VJU",
      level: "Cấp trường",
      status: "doing",
      statusText: "Đang thực hiện",
      students: "Lê Văn Nam",
      classCohort: "BCS-K68",
      supervisor: "TS. Nguyễn Hoàng Nam",
    });
    expect(created.approvalStatus).toBe("pending");

    const approved = await reviewModuleRecord(
      ADMIN_ACTOR,
      "student-research",
      created.id,
      "approved",
    );
    expect(approved.approvalStatus).toBe("approved");

    const list = await listModuleRecords(STUDENT_ACTOR, "student-research", {});
    expect(list.items.some((i) => i.id === created.id)).toBe(true);
  });

  it("supports permission overrides and PII anonymization without deleting self", async () => {
    await expect(deleteOrAnonymizeAccount(ADMIN_ACTOR, "usr_admin_01")).rejects.toThrow(
      ApiException,
    );

    const acc = await createAccount(ADMIN_ACTOR, {
      unit: "Khoa CNTT",
      code: "TEST-900",
      email: "test900@vju.edu.vn",
      fullName: "Test Researcher",
      role: "Sinh viên",
    });

    const beforePerms = await getEffectivePermissions(acc.id, "student");
    expect(beforePerms.modules.publications.create).toBe(false);

    await saveUserPermissions(ADMIN_ACTOR, acc.id, {
      role: "teacher",
      modules: {
        ...beforePerms.modules,
        publications: { create: true, edit: true, delete: false },
      },
    });
    const afterPerms = await getEffectivePermissions(acc.id, "student");
    expect(afterPerms.effectiveRole).toBe("teacher");
    expect(afterPerms.modules.publications.create).toBe(true);

    await deleteOrAnonymizeAccount(ADMIN_ACTOR, acc.id);
    const remaining = await listAccounts(ADMIN_ACTOR);
    expect(remaining.some((a) => a.id === acc.id)).toBe(false);
  });
});

import { eq } from "drizzle-orm";
import { getDb, schema } from "../db";
import { ApiException, throwResourceNotFound } from "../common/api-error";
import { parseOffsetLimit, toPageEnvelope, type PageEnvelope } from "../common/pagination";
import type { ModuleKey } from "../common/api-paths";
import { generateOpaqueToken } from "../security/crypto";
import { requirePermission } from "../security/rbac";
import type { Actor } from "../security/session";
import { recordAuditLog } from "./audit.service";
import { createWorkflowNotification } from "./notification.service";

type NonAccountModuleKey = Exclude<ModuleKey, "accounts">;

interface ModuleConfig {
  table: any;
  workflowEnabled: boolean;
  labelOf: (row: Record<string, any>) => string;
  filterValueOf?: (row: Record<string, any>) => string;
}

const MODULE_REGISTRY: Record<NonAccountModuleKey, ModuleConfig> = {
  overview: {
    table: schema.overviewTasks,
    workflowEnabled: false,
    labelOf: (r) => r.title || r.stt,
    filterValueOf: (r) => r.status || "",
  },
  courses: {
    table: schema.courses,
    workflowEnabled: false,
    labelOf: (r) => r.name || r.stt,
    filterValueOf: (r) => r.level || "",
  },
  publications: {
    table: schema.publications,
    workflowEnabled: true,
    labelOf: (r) => r.title || r.stt,
    filterValueOf: (r) => r.journalType || "",
  },
  "master-guide": {
    table: schema.masterTheses,
    workflowEnabled: true,
    labelOf: (r) => r.thesisName || r.stt,
    filterValueOf: (r) => r.status || "",
  },
  "bachelor-guide": {
    table: schema.bachelorTheses,
    workflowEnabled: true,
    labelOf: (r) => r.capstoneName || r.stt,
    filterValueOf: (r) => r.status || "",
  },
  "student-research": {
    table: schema.studentResearch,
    workflowEnabled: true,
    labelOf: (r) => r.topicName || r.stt,
    filterValueOf: (r) => r.status || "",
  },
  "lecturer-topics": {
    table: schema.facultyTopics,
    workflowEnabled: true,
    labelOf: (r) => r.title || r.stt,
    filterValueOf: (r) => r.topicType || "",
  },
  phd: {
    table: schema.phdCandidates,
    workflowEnabled: true,
    labelOf: (r) => r.thesis || r.stt,
    filterValueOf: (r) => r.status || "",
  },
  "lecturer-info": {
    table: schema.facultyProfiles,
    workflowEnabled: false,
    labelOf: (r) => r.fullName || r.stt,
    filterValueOf: (r) => r.title || "",
  },
  certificate: {
    table: schema.certificates,
    workflowEnabled: false,
    labelOf: (r) => r.fullName || r.stt,
    filterValueOf: (r) => r.gender || "",
  },
  conference: {
    table: schema.conferences,
    workflowEnabled: true,
    labelOf: (r) => r.conference || r.stt,
    filterValueOf: (r) => r.status || "",
  },
};

function getModuleConfig(moduleKey: string): ModuleConfig {
  const cfg = MODULE_REGISTRY[moduleKey as NonAccountModuleKey];
  if (!cfg) {
    throw new ApiException(400, "INVALID_MODULE", `Unknown module '${moduleKey}'.`);
  }
  return cfg;
}

function stripAcademicTitle(value: string): string {
  return (value || "")
    .replace(
      /^(?:PGS|GS|TS|ThS|BS|AS|Dr|Mr|Ms|Mrs|Prof|Professor|Assoc|Tiến sĩ|Giáo sư|Giảng sư|Phó giáo sư|PhD|博士|准教授|教授|副教授)\.?\s*/i,
      "",
    )
    .trim();
}

function isRowVisibleToActor(moduleKey: string, row: Record<string, any>, actor: Actor): boolean {
  if (actor.role === "admin") return true;
  if (moduleKey === "student-research" && actor.role === "student") {
    if (row.ownerUserId && row.ownerUserId === actor.userId) return true;
    const needles = [actor.fullName, actor.username, actor.code]
      .map((v) => (v || "").trim().toLowerCase())
      .filter(Boolean);
    const owners = String(row.students || "")
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    return owners.some((o) => needles.includes(o));
  }
  if (moduleKey === "lecturer-topics" && actor.role === "teacher") {
    if (row.ownerUserId && row.ownerUserId === actor.userId) return true;
    const teacherName = stripAcademicTitle(actor.fullName).toLowerCase();
    const candidates = [row.leader, row.title, row.unit, ...(String(row.members || "").split(","))]
      .map((v) => stripAcademicTitle(String(v || "")).toLowerCase())
      .filter(Boolean);
    return candidates.includes(teacherName);
  }
  return true;
}

function canActorMutateRow(moduleKey: string, row: Record<string, any>, actor: Actor): boolean {
  if (actor.role === "admin") return true;
  if (!isRowVisibleToActor(moduleKey, row, actor)) return false;
  if (moduleKey === "student-research" && actor.role === "student") {
    return !row.approvalStatus || row.approvalStatus === "pending" || row.approvalStatus === "supplement";
  }
  if (moduleKey === "lecturer-topics" && actor.role === "teacher") {
    return row.approvalStatus !== "approved";
  }
  return true;
}

function formatRecordOut(row: Record<string, any>): Record<string, any> {
  const { attachmentJson, ...rest } = row;
  let attachment = null;
  if (typeof attachmentJson === "string" && attachmentJson) {
    try {
      attachment = JSON.parse(attachmentJson);
    } catch {
      attachment = null;
    }
  }
  return { ...rest, attachment };
}

function sanitizePayloadForTable(
  table: any,
  input: Record<string, any>,
): Record<string, any> {
  const allowedCols = new Set(Object.keys(table));
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(input)) {
    if (k === "attachment") {
      out.attachmentJson = v ? JSON.stringify(v) : null;
      continue;
    }
    if (k === "id" || k === "createdAt" || k === "ownerUserId") continue;
    if (allowedCols.has(k) && v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}

export async function listModuleRecords(
  actor: Actor,
  moduleKey: string,
  query: Record<string, unknown>,
): Promise<PageEnvelope<Record<string, any>>> {
  const cfg = getModuleConfig(moduleKey);
  const db = getDb();
  const rows = (await db.select().from(cfg.table)) as Record<string, any>[];

  const search = String(query.search || "").trim().toLowerCase();
  const filterVal = String(query.filter || "all").trim();

  const visible = rows
    .filter((row) => isRowVisibleToActor(moduleKey, row, actor))
    .filter((row) => {
      if (filterVal && filterVal !== "all" && cfg.filterValueOf) {
        if (cfg.filterValueOf(row) !== filterVal) return false;
      }
      if (!search) return true;
      return Object.values(row).some((v) => String(v ?? "").toLowerCase().includes(search));
    })
    .sort((a, b) => Number.parseInt(b.stt, 10) - Number.parseInt(a.stt, 10))
    .map(formatRecordOut);

  return toPageEnvelope(visible, parseOffsetLimit(query, 100, 500));
}

export async function createModuleRecord(
  actor: Actor,
  moduleKey: NonAccountModuleKey,
  payload: Record<string, any>,
): Promise<Record<string, any>> {
  await requirePermission(actor, moduleKey, "create");
  const cfg = getModuleConfig(moduleKey);
  const db = getDb();
  const existing = (await db.select().from(cfg.table)) as Record<string, any>[];
  const maxStt = existing.reduce((acc, r) => Math.max(acc, Number.parseInt(r.stt, 10) || 0), 0);
  const nextStt = String(maxStt + 1).padStart(2, "0");
  const now = new Date().toISOString();

  const clean = sanitizePayloadForTable(cfg.table, payload);
  const workflowPatch = cfg.workflowEnabled
    ? actor.role === "admin"
      ? { approvalStatus: "approved", approvedBy: actor.fullName, approvalUpdatedAt: now }
      : { approvalStatus: "pending", submittedBy: actor.fullName, approvalUpdatedAt: now }
    : {};

  const [created] = (await db
    .insert(cfg.table)
    .values({
      ...clean,
      id: `${moduleKey}_${generateOpaqueToken(8)}`,
      stt: nextStt,
      ownerUserId: actor.userId,
      ...workflowPatch,
      createdAt: now,
      updatedAt: now,
    })
    .returning()) as Record<string, any>[];

  if (!created) {
    throw new ApiException(500, "INTERNAL_ERROR", "Failed to create record.");
  }

  if (cfg.workflowEnabled && actor.role !== "admin") {
    const label = cfg.labelOf(created);
    await createWorkflowNotification({
      title: "Hồ sơ mới chờ phê duyệt",
      content: `${actor.fullName} vừa gửi hồ sơ '${label}' chờ Ban Quản lý xét duyệt.`,
      category: "NCKH",
      targetView: moduleKey,
      roleTarget: "admin",
    });
  }

  await recordAuditLog(actor, "RECORD_CREATE", moduleKey, created.id, `Created ${moduleKey} #${nextStt}`);
  return formatRecordOut(created);
}

export async function updateModuleRecord(
  actor: Actor,
  moduleKey: NonAccountModuleKey,
  idOrStt: string,
  payload: Record<string, any>,
): Promise<Record<string, any>> {
  await requirePermission(actor, moduleKey, "edit");
  const cfg = getModuleConfig(moduleKey);
  const db = getDb();
  const all = (await db.select().from(cfg.table)) as Record<string, any>[];
  const target = all.find((r) => r.id === idOrStt || r.stt === idOrStt);

  if (!target) {
    throwResourceNotFound(actor.role, moduleKey);
  }
  if (!canActorMutateRow(moduleKey, target, actor)) {
    throw new ApiException(403, "PERMISSION_DENIED", "You cannot modify this record.");
  }

  const now = new Date().toISOString();
  const clean = sanitizePayloadForTable(cfg.table, payload);
  delete clean.stt;

  const workflowPatch =
    cfg.workflowEnabled && actor.role !== "admin"
      ? { approvalStatus: "pending", submittedBy: actor.fullName, approvedBy: null, approvalUpdatedAt: now }
      : {};

  const [updated] = (await db
    .update(cfg.table)
    .set({ ...clean, ...workflowPatch, updatedAt: now })
    .where(eq(cfg.table.id, target.id))
    .returning()) as Record<string, any>[];

  if (!updated) {
    throw new ApiException(500, "INTERNAL_ERROR", "Failed to update record.");
  }

  await recordAuditLog(actor, "RECORD_UPDATE", moduleKey, target.id, `Updated ${moduleKey} #${target.stt}`);
  return formatRecordOut(updated);
}

export async function deleteModuleRecord(
  actor: Actor,
  moduleKey: NonAccountModuleKey,
  idOrStt: string,
): Promise<void> {
  await requirePermission(actor, moduleKey, "delete");
  const cfg = getModuleConfig(moduleKey);
  const db = getDb();
  const all = (await db.select().from(cfg.table)) as Record<string, any>[];
  const target = all.find((r) => r.id === idOrStt || r.stt === idOrStt);

  if (!target) {
    throwResourceNotFound(actor.role, moduleKey);
  }
  if (!canActorMutateRow(moduleKey, target, actor)) {
    throw new ApiException(403, "PERMISSION_DENIED", "You cannot delete this record.");
  }

  await db.delete(cfg.table).where(eq(cfg.table.id, target.id));
  await recordAuditLog(actor, "RECORD_DELETE", moduleKey, target.id, `Deleted ${moduleKey} #${target.stt}`);
}

export async function reviewModuleRecord(
  actor: Actor,
  moduleKey: NonAccountModuleKey,
  idOrStt: string,
  decision: "approved" | "supplement",
  note?: string,
): Promise<Record<string, any>> {
  await requirePermission(actor, moduleKey, "approve");
  const cfg = getModuleConfig(moduleKey);
  if (!cfg.workflowEnabled) {
    throw new ApiException(400, "WORKFLOW_NOT_SUPPORTED", "This module does not use approval workflow.");
  }
  if (decision === "supplement" && (!note || !note.trim())) {
    throw new ApiException(400, "VALIDATION_ERROR", "Supplement note is required.");
  }

  const db = getDb();
  const all = (await db.select().from(cfg.table)) as Record<string, any>[];
  const target = all.find((r) => r.id === idOrStt || r.stt === idOrStt);
  if (!target) {
    throwResourceNotFound(actor.role, moduleKey);
  }

  const now = new Date().toISOString();
  const [updated] = (await db
    .update(cfg.table)
    .set({
      approvalStatus: decision,
      approvalNote: decision === "approved" ? "" : note!.trim(),
      approvedBy: actor.fullName,
      approvalUpdatedAt: now,
      updatedAt: now,
    })
    .where(eq(cfg.table.id, target.id))
    .returning()) as Record<string, any>[];

  if (!updated) {
    throw new ApiException(500, "INTERNAL_ERROR", "Failed to review record.");
  }

  const label = cfg.labelOf(updated);
  await createWorkflowNotification({
    title: decision === "approved" ? "Hồ sơ đã được phê duyệt" : "Yêu cầu bổ sung hồ sơ",
    content:
      decision === "approved"
        ? `Hồ sơ '${label}' đã được ${actor.fullName} phê duyệt.`
        : `Hồ sơ '${label}' cần bổ sung: ${note!.trim()}`,
    category: "NCKH",
    targetView: moduleKey,
    userId: target.ownerUserId ?? null,
  });

  await recordAuditLog(actor, `RECORD_${decision.toUpperCase()}`, moduleKey, target.id, `${decision} ${moduleKey} #${target.stt}`);
  return formatRecordOut(updated);
}

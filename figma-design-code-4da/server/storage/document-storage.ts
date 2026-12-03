import fs from "node:fs/promises";
import path from "node:path";
import { eq } from "drizzle-orm";
import { getDb, schema } from "../db";
import { ApiException, throwResourceNotFound } from "../common/api-error";
import { generateOpaqueToken, sha256Hex } from "../security/crypto";
import type { Actor } from "../security/session";

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".csv",
  ".txt",
  ".png",
  ".jpg",
  ".jpeg",
  ".webp",
]);

function getUploadRoot(): string {
  return process.env.QLKHCN_UPLOAD_DIR || path.resolve(process.cwd(), "data/uploads");
}

function sanitizeFileName(rawName: string): string {
  const base = path.basename(rawName || "").trim();
  if (!base || base.includes("..") || base.includes("/") || base.includes("\\")) {
    throw new ApiException(400, "INVALID_FILE_NAME", "Invalid attachment filename.");
  }
  const ext = path.extname(base).toLowerCase();
  if (!ext || !ALLOWED_EXTENSIONS.has(ext)) {
    throw new ApiException(400, "UNSUPPORTED_DOCUMENT_TYPE", `Unsupported file extension '${ext}'.`);
  }
  return base;
}

export interface UploadedAttachmentDto {
  id: string;
  name: string;
  size: number;
  mimeType: string;
  uploadedAt: string;
  sha256: string;
}

export async function saveUploadedAttachment(
  actor: Actor,
  fileName: string,
  mimeType: string,
  bytes: Uint8Array,
): Promise<UploadedAttachmentDto> {
  if (!bytes || bytes.length === 0) {
    throw new ApiException(400, "EMPTY_FILE", "Uploaded file is empty.");
  }
  if (bytes.length > MAX_FILE_BYTES) {
    throw new ApiException(413, "FILE_TOO_LARGE", "Attachment exceeds the 10 MB limit.");
  }

  const safeName = sanitizeFileName(fileName);
  const ext = path.extname(safeName).toLowerCase();
  const id = `att_${generateOpaqueToken(12)}`;
  const storageKey = `${id}${ext}`;
  const root = getUploadRoot();
  const targetPath = path.join(root, storageKey);

  await fs.mkdir(root, { recursive: true });
  await fs.writeFile(targetPath, bytes);

  const now = new Date().toISOString();
  const digest = sha256Hex(bytes);

  try {
    const db = getDb();
    await db.insert(schema.attachments).values({
      id,
      originalName: safeName,
      mimeType: mimeType || "application/octet-stream",
      sizeBytes: bytes.length,
      storageKey,
      sha256: digest,
      uploadedByUserId: actor.userId,
      createdAt: now,
    });
  } catch (err) {
    await fs.unlink(targetPath).catch(() => {});
    throw err;
  }

  return {
    id,
    name: safeName,
    size: bytes.length,
    mimeType: mimeType || "application/octet-stream",
    uploadedAt: now,
    sha256: digest,
  };
}

export async function loadAttachmentBinary(actor: Actor, attachmentId: string) {
  const db = getDb();
  const [row] = await db
    .select()
    .from(schema.attachments)
    .where(eq(schema.attachments.id, attachmentId));

  if (!row) {
    throwResourceNotFound(actor.role, "Attachment");
  }

  const fullPath = path.join(getUploadRoot(), path.basename(row.storageKey));
  const bytes = await fs.readFile(fullPath).catch(() => {
    throw new ApiException(404, "RESOURCE_NOT_FOUND", "Attachment binary missing from storage.");
  });

  return {
    meta: row,
    bytes,
  };
}

import { defineEventHandler, getRouterParam, setHeader } from "h3";
import { withProblemHandler } from "../../../../common/api-error";
import { requireAuthenticatedRequest } from "../../../../security/request-guard";
import { loadAttachmentBinary } from "../../../../storage/document-storage";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const id = getRouterParam(event, "id") || "";
    const { meta, bytes } = await loadAttachmentBinary(actor, id);
    setHeader(event, "Content-Type", meta.mimeType);
    setHeader(
      event,
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(meta.originalName)}"`,
    );
    return bytes;
  }),
);

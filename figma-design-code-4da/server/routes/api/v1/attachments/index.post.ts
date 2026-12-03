import { defineEventHandler, readMultipartFormData, setResponseStatus } from "h3";
import { ApiException, withProblemHandler } from "../../../../common/api-error";
import { requireAuthenticatedRequest } from "../../../../security/request-guard";
import { saveUploadedAttachment } from "../../../../storage/document-storage";

export default defineEventHandler((event) =>
  withProblemHandler(event, async () => {
    const actor = await requireAuthenticatedRequest(event);
    const form = await readMultipartFormData(event);
    const filePart = form?.find((part) => part.filename && part.data);
    if (!filePart || !filePart.filename) {
      throw new ApiException(400, "EMPTY_FILE", "No file attached in multipart payload.");
    }
    const attachment = await saveUploadedAttachment(
      actor,
      filePart.filename,
      filePart.type || "application/octet-stream",
      filePart.data,
    );
    setResponseStatus(event, 201);
    return { attachment };
  }),
);

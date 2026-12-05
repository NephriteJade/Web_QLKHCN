import { apiBlob, apiForm, API_BASE, API_ROUTES } from "@/lib/api";
import type { AttachmentMeta } from "@/types";

export const attachmentsApi = {
  upload: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return apiForm<{ attachment: AttachmentMeta }>(
      API_ROUTES.attachments.upload,
      form,
    );
  },
  downloadUrl: (id: string) => `${API_BASE}${API_ROUTES.attachments.download(id)}`,
  downloadBlob: (id: string) => apiBlob(API_ROUTES.attachments.download(id)),
};

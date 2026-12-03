export interface PageEnvelope<T> {
  items: T[];
  total: number;
  offset: number;
  limit: number;
}

export interface AttachmentMeta {
  id?: string;
  name: string;
  size: number;
  uploadedAt: string;
  mimeType?: string;
}

export type ApprovalStatus = "pending" | "approved" | "supplement";

export interface WorkflowFields {
  id?: string;
  approvalStatus?: ApprovalStatus;
  approvalNote?: string;
  approvalUpdatedAt?: string;
  submittedBy?: string;
  approvedBy?: string;
  ownerUserId?: string;
  attachment?: AttachmentMeta | null;
}

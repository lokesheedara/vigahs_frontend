// types/attachment.ts
//
// Files attached to employees, vehicles and invoice register lines.

/** The collection path of the record a file is attached to. */
export type AttachmentOwner = "employees" | "vehicles" | "invoice-entries";

/** A stored file's details; the bytes come from its own endpoint. */
export interface Attachment {
  id: string;
  /** What the file is; the allowed values depend on the owner. */
  category: string;
  /** Optional free text, e.g. the training course a certificate is for. */
  label: string | null;
  filename: string;
  /** Decided by the server from the file extension. */
  content_type: string;
  size: number;
  uploaded_by_user_id: string;
  /** ISO 8601 timestamp */
  created_at: string;
}

export interface AttachmentFile {
  blob: Blob;
  filename: string;
}

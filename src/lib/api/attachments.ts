// lib/api/attachments.ts
import { apiClient, axiosInstance } from "./client";
import { API_ENDPOINTS } from "./endpoints";
import { parseFilename } from "./invoices";
import type { Attachment, AttachmentFile, AttachmentOwner } from "@/src/types/attachment";

export function listAttachments(owner: AttachmentOwner, ownerId: string): Promise<Attachment[]> {
  return apiClient.get<Attachment[]>(API_ENDPOINTS.ATTACHMENTS.list(owner, ownerId));
}

export interface AttachmentUpload {
  file: File;
  category: string;
  label?: string;
}

/** POST (multipart) — attach a file to a record. */
export function uploadAttachment(
  owner: AttachmentOwner,
  ownerId: string,
  { file, category, label }: AttachmentUpload,
): Promise<Attachment> {
  const form = new FormData();
  form.append("file", file);
  form.append("category", category);
  if (label?.trim()) form.append("label", label.trim());
  return apiClient.post<Attachment>(API_ENDPOINTS.ATTACHMENTS.list(owner, ownerId), form, {
    // Let the browser set multipart/form-data with its boundary.
    headers: { "Content-Type": null },
  });
}

export function deleteAttachment(
  owner: AttachmentOwner,
  ownerId: string,
  attachmentId: string,
): Promise<void> {
  return apiClient.delete<void>(API_ENDPOINTS.ATTACHMENTS.file(owner, ownerId, attachmentId));
}

/**
 * The file's bytes and name. Fetched through the API client (not a plain
 * link) so auth and token refresh work the same as every other call.
 */
export async function fetchAttachmentFile(
  owner: AttachmentOwner,
  ownerId: string,
  attachment: Pick<Attachment, "id" | "filename">,
): Promise<AttachmentFile> {
  const response = await axiosInstance.get<Blob>(
    API_ENDPOINTS.ATTACHMENTS.file(owner, ownerId, attachment.id),
    { responseType: "blob" },
  );
  const filename = parseFilename(
    response.headers["content-disposition"] as string | undefined,
    attachment.filename,
  );
  return { blob: response.data, filename };
}

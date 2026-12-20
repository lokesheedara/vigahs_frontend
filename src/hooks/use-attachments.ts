// hooks/use-attachments.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  deleteAttachment,
  fetchAttachmentFile,
  listAttachments,
  uploadAttachment,
  type AttachmentUpload,
} from "@/src/lib/api/attachments";
import { queryKeys } from "@/src/lib/api/query-keys";
import type { Attachment, AttachmentOwner } from "@/src/types/attachment";

export function useAttachments(owner: AttachmentOwner, ownerId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.attachments.list(owner, ownerId ?? ""),
    queryFn: () => listAttachments(owner, ownerId as string),
    enabled: Boolean(ownerId),
  });
}

export function useUploadAttachment(owner: AttachmentOwner, ownerId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (upload: AttachmentUpload) => uploadAttachment(owner, ownerId, upload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.attachments.list(owner, ownerId) });
    },
  });
}

export function useDeleteAttachment(owner: AttachmentOwner, ownerId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (attachmentId: string) => deleteAttachment(owner, ownerId, attachmentId),
    onSuccess: (_, attachmentId) => {
      qc.setQueryData<Attachment[]>(queryKeys.attachments.list(owner, ownerId), (current) =>
        current?.filter((attachment) => attachment.id !== attachmentId),
      );
      qc.removeQueries({ queryKey: queryKeys.attachments.file(attachmentId) });
    },
  });
}

/** The file's bytes, for previewing. Stored files never change. */
export function useAttachmentFile(
  owner: AttachmentOwner,
  ownerId: string,
  attachment: Attachment | null,
  enabled = true,
) {
  return useQuery({
    queryKey: queryKeys.attachments.file(attachment?.id ?? ""),
    queryFn: () => fetchAttachmentFile(owner, ownerId, attachment as Attachment),
    enabled: enabled && attachment !== null,
    staleTime: Infinity,
  });
}

"use client"

import * as React from "react"
import { Download, Eye, FileText, ImageIcon, Paperclip, Trash2, X } from "lucide-react"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, type SelectOption } from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { BlobView } from "@/components/shared/blob-view"
import { ErrorState } from "@/components/shared/data-states"
import {
  useAttachmentFile,
  useAttachments,
  useDeleteAttachment,
  useUploadAttachment,
} from "@/src/hooks/use-attachments"
import { fetchAttachmentFile, uploadAttachment } from "@/src/lib/api/attachments"
import { getApiErrorMessage } from "@/src/lib/api/errors"
import { queryKeys } from "@/src/lib/api/query-keys"
import {
  ATTACHMENT_ACCEPT,
  ATTACHMENT_CATEGORIES,
  PHOTO_ACCEPT,
  categoryLabel,
  previewKind,
  validateAttachmentFile,
} from "@/src/lib/attachments"
import { formatDate } from "@/src/lib/format"
import { formatFileSize } from "@/src/lib/invoices/format"
import { saveBlobToDisk } from "@/src/lib/invoices/download"
import type { Attachment, AttachmentOwner } from "@/src/types/attachment"

/** A file picked on a create form, uploaded once the record exists. */
export interface PendingAttachment {
  key: string
  file: File
  category: string
  label?: string
}

/** The category whose files say which training course they are for. */
const COURSE_CATEGORY = "training_certificate"

interface AttachmentsEditorProps {
  owner: AttachmentOwner
  /** The saved record. Without one, picked files are queued in `pending`. */
  ownerId?: string
  pending?: PendingAttachment[]
  onPendingChange?: (next: PendingAttachment[]) => void
  /** Courses a training certificate can be for (the employee's trainings). */
  courseOptions?: SelectOption[]
  disabled?: boolean
  /** Prefix for element ids, unique on the page. */
  idPrefix: string
}

/**
 * Attach documents to a record: pick what the file is, then the file. On a
 * saved record each file uploads at once and can be viewed, downloaded or
 * removed. On a create form files wait in a queue until the record is saved
 * (see `useUploadPendingAttachments`).
 */
export function AttachmentsEditor({
  owner,
  ownerId,
  pending = [],
  onPendingChange,
  courseOptions,
  disabled,
  idPrefix,
}: AttachmentsEditorProps) {
  const categories = ATTACHMENT_CATEGORIES[owner]
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [category, setCategory] = React.useState(categories[0].value)
  const [course, setCourse] = React.useState<string | null>(null)
  const [previewing, setPreviewing] = React.useState<Attachment | null>(null)

  const live = Boolean(ownerId)
  const list = useAttachments(owner, ownerId)
  const upload = useUploadAttachment(owner, ownerId ?? "")
  const remove = useDeleteAttachment(owner, ownerId ?? "")

  const isPhoto = categories.find((c) => c.value === category)?.photo === true
  const showCourse = category === COURSE_CATEGORY && Boolean(courseOptions?.length)
  const label = showCourse ? course ?? undefined : undefined
  const busy = disabled || upload.isPending

  const onPicked = (file: File | null) => {
    if (inputRef.current) inputRef.current.value = ""
    if (!file) return
    const problem = validateAttachmentFile(file, isPhoto)
    if (problem) {
      toast.error(problem)
      return
    }
    if (!live) {
      const queued = isPhoto ? pending.filter((item) => item.category !== category) : pending
      onPendingChange?.([
        ...queued,
        { key: `${Date.now()}-${file.name}`, file, category, label },
      ])
      return
    }
    upload.mutate(
      { file, category, label },
      {
        onSuccess: () => toast.success(`${categoryLabel(owner, category)} attached`),
        onError: (error) => toast.error(getApiErrorMessage(error, "Could not attach the file.")),
      },
    )
  }

  const download = async (attachment: Attachment) => {
    try {
      saveBlobToDisk(await fetchAttachmentFile(owner, ownerId as string, attachment))
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not download the file."))
    }
  }

  const categoryItems: SelectOption[] = categories.map((c) => ({ value: c.value, label: c.label }))
  const sorted = [...(list.data ?? [])].sort(
    (a, b) =>
      categories.findIndex((c) => c.value === a.category) -
      categories.findIndex((c) => c.value === b.category),
  )

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-2">
        <div className="grid min-w-48 flex-1 gap-1.5">
          <label htmlFor={`${idPrefix}-category`} className="text-xs font-medium text-muted-foreground">
            Document type
          </label>
          <Select
            id={`${idPrefix}-category`}
            items={categoryItems}
            value={category}
            onValueChange={(value) => setCategory(value)}
            disabled={busy}
          />
        </div>
        {showCourse && (
          <div className="grid min-w-48 flex-1 gap-1.5">
            <label htmlFor={`${idPrefix}-course`} className="text-xs font-medium text-muted-foreground">
              Course
            </label>
            <Select
              id={`${idPrefix}-course`}
              items={courseOptions ?? []}
              value={course}
              onValueChange={setCourse}
              placeholder="Which course?"
              disabled={busy}
            />
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept={isPhoto ? PHOTO_ACCEPT : ATTACHMENT_ACCEPT}
          className="sr-only"
          aria-label="Attach file"
          tabIndex={-1}
          disabled={busy}
          onChange={(event) => onPicked(event.target.files?.[0] ?? null)}
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
        >
          {upload.isPending ? <Spinner /> : <Paperclip />}
          Attach file…
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        {isPhoto
          ? "A .jpg, .png or .webp image. It replaces the current photo."
          : "PDF, image, Word or Excel file, up to 10 MB."}
      </p>

      {live && list.isError && <ErrorState error={list.error} onRetry={() => list.refetch()} />}
      {live && list.isPending && (
        <div className="flex justify-center py-4">
          <Spinner />
        </div>
      )}

      {live && list.data && sorted.length === 0 && (
        <p className="text-sm text-muted-foreground">No documents attached yet.</p>
      )}

      {(sorted.length > 0 || pending.length > 0) && (
        <ul className="divide-y divide-border rounded-lg border border-input">
          {live &&
            sorted.map((attachment) => {
              const kind = previewKind(attachment.content_type)
              const Icon = kind === "image" ? ImageIcon : FileText
              return (
                <li key={attachment.id} className="flex items-center gap-3 px-3 py-2">
                  <Icon className="size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{attachment.filename}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {categoryLabel(owner, attachment.category)}
                      {attachment.label ? ` · ${attachment.label}` : ""} ·{" "}
                      {formatFileSize(attachment.size)} · {formatDate(attachment.created_at)}
                    </p>
                  </div>
                  {kind && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={`View ${attachment.filename}`}
                      onClick={() => setPreviewing(attachment)}
                    >
                      <Eye />
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={`Download ${attachment.filename}`}
                    onClick={() => download(attachment)}
                  >
                    <Download />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="text-destructive"
                    aria-label={`Remove ${attachment.filename}`}
                    disabled={disabled || remove.isPending}
                    onClick={() =>
                      remove.mutate(attachment.id, {
                        onSuccess: () => toast.success("File removed"),
                        onError: (error) =>
                          toast.error(getApiErrorMessage(error, "Could not remove the file.")),
                      })
                    }
                  >
                    <Trash2 />
                  </Button>
                </li>
              )
            })}
          {!live &&
            pending.map((item) => (
              <li key={item.key} className="flex items-center gap-3 px-3 py-2">
                <Paperclip className="size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.file.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {categoryLabel(owner, item.category)}
                    {item.label ? ` · ${item.label}` : ""} · {formatFileSize(item.file.size)} ·
                    uploads when saved
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Remove ${item.file.name}`}
                  disabled={disabled}
                  onClick={() => onPendingChange?.(pending.filter((other) => other.key !== item.key))}
                >
                  <X />
                </Button>
              </li>
            ))}
        </ul>
      )}

      {live && (
        <AttachmentPreviewDialog
          owner={owner}
          ownerId={ownerId as string}
          attachment={previewing}
          onClose={() => setPreviewing(null)}
          onDownload={download}
        />
      )}
    </div>
  )
}

function AttachmentPreviewDialog({
  owner,
  ownerId,
  attachment,
  onClose,
  onDownload,
}: {
  owner: AttachmentOwner
  ownerId: string
  attachment: Attachment | null
  onClose: () => void
  onDownload: (attachment: Attachment) => void
}) {
  const kind = previewKind(attachment?.content_type ?? null)
  const file = useAttachmentFile(owner, ownerId, attachment, kind !== null)

  let body: React.ReactNode = null
  if (attachment && kind) {
    if (file.isError) body = <ErrorState error={file.error} onRetry={() => file.refetch()} />
    else if (!file.data)
      body = (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      )
    else body = <BlobView blob={file.data.blob} kind={kind} title={attachment.filename} />
  }

  return (
    <Dialog open={attachment !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{attachment ? categoryLabel(owner, attachment.category) : "File"}</DialogTitle>
          <DialogDescription className="truncate">{attachment?.filename}</DialogDescription>
        </DialogHeader>
        {body}
        <DialogFooter>
          <Button variant="outline" onClick={() => attachment && onDownload(attachment)}>
            <Download />
            Download
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Uploads files queued on a create form once the record exists. Resolves to
 * the names of files that failed, so the caller can say which to re-attach.
 */
export function useUploadPendingAttachments(owner: AttachmentOwner) {
  const qc = useQueryClient()
  return React.useCallback(
    async (ownerId: string, pending: PendingAttachment[]): Promise<string[]> => {
      const failed: string[] = []
      for (const item of pending) {
        try {
          await uploadAttachment(owner, ownerId, item)
        } catch {
          failed.push(item.file.name)
        }
      }
      if (pending.length) {
        await qc.invalidateQueries({ queryKey: queryKeys.attachments.list(owner, ownerId) })
      }
      return failed
    },
    [owner, qc],
  )
}

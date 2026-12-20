"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { BlobView } from "@/components/shared/blob-view"
import { useAttachmentFile, useAttachments } from "@/src/hooks/use-attachments"
import { initials } from "@/src/lib/format"
import type { Employee } from "@/src/types/domain"

/** The employee's passport-size photo when one is uploaded, else their initials. */
export function EmployeePhoto({ employee }: { employee: Employee }) {
  const attachments = useAttachments("employees", employee.id)
  const photo = attachments.data?.find((attachment) => attachment.category === "photo") ?? null
  const file = useAttachmentFile("employees", employee.id, photo)

  if (file.data) {
    return (
      <div className="size-20 overflow-hidden rounded-full shadow-raised">
        <BlobView
          blob={file.data.blob}
          kind="image"
          title={`Photo of ${employee.full_name}`}
          className="size-full object-cover"
        />
      </div>
    )
  }
  return (
    <Avatar className="size-16">
      <AvatarFallback className="bg-sea/10 text-lg text-sea">{initials(employee.full_name)}</AvatarFallback>
    </Avatar>
  )
}

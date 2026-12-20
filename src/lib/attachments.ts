// lib/attachments.ts
//
// Categories and client-side checks for attachments, mirroring the API's
// `attachment_service`: a PDF, an image, or a Word or Excel file of at most
// 10 MB (a passport photo must be an image). The server decides the stored
// type from the extension, so the extension is what is checked here too.

import { formatFileSize } from "@/src/lib/invoices/format";
import type { AttachmentOwner } from "@/src/types/attachment";

export interface AttachmentCategory {
  value: string;
  label: string;
  /** Only images, and a new upload replaces the old one. */
  photo?: boolean;
}

export const ATTACHMENT_CATEGORIES: Record<AttachmentOwner, readonly AttachmentCategory[]> = {
  employees: [
    { value: "passport", label: "Passport copy" },
    { value: "work_permit", label: "Work permit" },
    { value: "employment_contract", label: "Employment contract" },
    { value: "salary_voucher", label: "Salary voucher" },
    { value: "training_certificate", label: "Training card / certificate" },
    { value: "photo", label: "Passport-size photo", photo: true },
    { value: "other", label: "Other" },
  ],
  vehicles: [
    { value: "registration", label: "Vehicle registration" },
    { value: "road_tax", label: "Road tax" },
    { value: "insurance", label: "Insurance" },
    { value: "season_parking_invoice", label: "Season parking invoice" },
    { value: "summons", label: "Summons" },
    { value: "repair", label: "Repair" },
    { value: "other", label: "Other" },
  ],
  "invoice-entries": [
    { value: "invoice", label: "Invoice" },
    { value: "credit_note", label: "Credit note" },
    { value: "other", label: "Other document" },
  ],
};

export function categoryLabel(owner: AttachmentOwner, value: string): string {
  return ATTACHMENT_CATEGORIES[owner].find((c) => c.value === value)?.label ?? value;
}

/** Mirrors the API's ATTACHMENT_MAX_SIZE_MB. */
export const MAX_ATTACHMENT_SIZE = 10 * 1024 * 1024;

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"] as const;
const FILE_EXTENSIONS = [
  ".pdf",
  ...IMAGE_EXTENSIONS,
  ".heic",
  ".heif",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
] as const;

export const PHOTO_ACCEPT = [...IMAGE_EXTENSIONS, "image/jpeg", "image/png", "image/webp"].join(",");
export const ATTACHMENT_ACCEPT = [
  ...FILE_EXTENSIONS,
  "application/pdf",
  "image/*",
].join(",");

/** Why a picked file can't be attached, or `null` when it can. */
export function validateAttachmentFile(file: File, photo = false): string | null {
  if (file.size === 0) return "The selected file is empty.";
  if (file.size > MAX_ATTACHMENT_SIZE) {
    return `File is too large (${formatFileSize(file.size)}). Maximum size is 10 MB.`;
  }
  const name = file.name.toLowerCase();
  const allowed: readonly string[] = photo ? IMAGE_EXTENSIONS : FILE_EXTENSIONS;
  if (!allowed.some((ext) => name.endsWith(ext))) {
    return photo
      ? "Upload the photo as a .jpg, .png or .webp image."
      : "Upload a PDF, an image, or a Word or Excel file.";
  }
  return null;
}

/** How a file can be shown in the browser; `null` means download only. */
export function previewKind(contentType: string | null): "image" | "pdf" | null {
  if (contentType === "application/pdf") return "pdf";
  if (contentType === "image/jpeg" || contentType === "image/png" || contentType === "image/webp") {
    return "image";
  }
  return null;
}

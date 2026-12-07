"use client"

import * as React from "react"
import { Camera, Paperclip, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { formatFileSize } from "@/src/lib/invoices/format"
import { RECEIPT_FILE_ACCEPT, validateReceiptFile } from "@/src/lib/petty-cash/receipt"

interface ReceiptPickerProps {
  id: string
  file: File | null
  /** Called with the picked file (or null when cleared) and why it is unusable, if it is. */
  onFileChange: (file: File | null, error: string | null) => void
  error?: string | null
  disabled?: boolean
  /** Name of the receipt already attached, shown so the user knows a pick replaces it. */
  currentFilename?: string | null
}

/**
 * Optional receipt file picker (PDF or photo). On phones the image types let
 * the browser offer the camera, so a paper receipt can be snapped directly.
 */
export function ReceiptPicker({
  id,
  file,
  onFileChange,
  error,
  disabled,
  currentFilename,
}: ReceiptPickerProps) {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const errorId = `${id}-error`

  const clear = () => {
    onFileChange(null, null)
    if (inputRef.current) inputRef.current.value = ""
  }

  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        Receipt
      </label>
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={RECEIPT_FILE_ACCEPT}
        className="sr-only"
        disabled={disabled}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => {
          const picked = event.target.files?.[0] ?? null
          onFileChange(picked, picked ? validateReceiptFile(picked) : null)
        }}
      />
      {file ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-input px-3 py-2">
          <span className="flex min-w-0 items-center gap-2">
            <Paperclip className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 truncate text-sm">{file.name}</span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {formatFileSize(file.size)}
            </span>
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Remove receipt file"
            onClick={clear}
            disabled={disabled}
          >
            <X />
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          variant="outline"
          className="w-full justify-start"
          onClick={() => inputRef.current?.click()}
          disabled={disabled}
        >
          <Camera />
          {currentFilename ? "Replace receipt…" : "Upload receipt…"}
        </Button>
      )}
      {error ? (
        <p id={errorId} className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          {currentFilename && !file
            ? `Attached: ${currentFilename}. Pick a file to replace it.`
            : "Optional. PDF or photo, up to 10 MB."}
        </p>
      )}
    </div>
  )
}

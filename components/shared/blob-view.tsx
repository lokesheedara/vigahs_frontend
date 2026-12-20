"use client"

import * as React from "react"

/**
 * Shows a fetched file (an image or a PDF). The object URL is set on the element directly and
 * revoked when the blob changes or the view unmounts, so no URL leaks and none
 * is revoked while still on screen.
 */
export function BlobView({
  blob,
  kind,
  title,
  className,
}: {
  blob: Blob
  kind: "image" | "pdf"
  title: string
  /** Replaces the default sizing classes. */
  className?: string
}) {
  const imageRef = React.useRef<HTMLImageElement>(null)
  const frameRef = React.useRef<HTMLIFrameElement>(null)

  React.useEffect(() => {
    const url = URL.createObjectURL(blob)
    const element = kind === "image" ? imageRef.current : frameRef.current
    if (element) element.src = url
    return () => URL.revokeObjectURL(url)
  }, [blob, kind])

  if (kind === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- a local blob URL, not an optimisable asset
      <img
        ref={imageRef}
        alt={title}
        className={className ?? "mx-auto max-h-[70vh] w-auto rounded-lg object-contain"}
      />
    )
  }
  return <iframe ref={frameRef} title={title} className={className ?? "h-[70vh] w-full rounded-lg border border-input"} />
}

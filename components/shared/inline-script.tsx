"use client"

/**
 * An inline `<script>` that runs once during HTML parsing (before first paint)
 * and is inert afterwards.
 *
 * Rendered as `text/javascript` on the server so the browser executes it, and
 * as `text/plain` on the client so React doesn't warn about rendering a script
 * tag during hydration. `suppressHydrationWarning` covers the type mismatch.
 * See node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

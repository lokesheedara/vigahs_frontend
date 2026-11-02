import { LockIcon } from "lucide-react"

/**
 * Stands in for a list's branch filter while a root admin views as a branch:
 * shaped like the filter control, but showing the branch it is locked to.
 */
export function ScopeLockChip({ branchName }: { branchName: string | undefined }) {
  return (
    <div className="grid gap-1.5">
      <span className="text-sm leading-none font-medium text-foreground/90">Branch</span>
      <span
        role="status"
        aria-label={`Locked to ${branchName ?? "the branch you are viewing as"}`}
        className="inline-flex h-10 max-w-56 items-center gap-2 rounded-full bg-sea/10 px-4 text-sm text-sea"
      >
        <LockIcon className="size-3.5 shrink-0" aria-hidden />
        <span className="truncate font-medium">{branchName ?? "…"}</span>
      </span>
    </div>
  )
}

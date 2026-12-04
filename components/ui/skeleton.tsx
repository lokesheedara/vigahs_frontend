import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("skeleton-shimmer rounded-lg bg-overlay/[0.06]", className)}
      {...props}
    />
  )
}

export { Skeleton }

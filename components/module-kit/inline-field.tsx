import * as React from "react"

import { Label } from "@/components/ui/label"

/** A toolbar filter with its label beside it ("From date [  ]"), not above. */
export function InlineField({
  id,
  label,
  children,
}: Readonly<{ id: string; label: string; children: React.ReactNode }>) {
  return (
    <div className="flex items-center gap-2">
      <Label htmlFor={id} className="text-xs font-normal whitespace-nowrap text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  )
}

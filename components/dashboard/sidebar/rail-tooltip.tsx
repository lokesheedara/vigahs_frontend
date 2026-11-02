"use client"

import * as React from "react"

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

interface RailTooltipProps {
  /** Only the icon rail needs tooltips; expanded rows show their labels. */
  enabled: boolean
  content: React.ReactNode
  /** The trigger element; it receives the tooltip's props and ref. */
  children: React.ReactElement
}

/** Label beside an icon-only sidebar control in collapsed-rail mode. */
export function RailTooltip({ enabled, content, children }: RailTooltipProps) {
  if (!enabled) return children
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side="right">{content}</TooltipContent>
    </Tooltip>
  )
}

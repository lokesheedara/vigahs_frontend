"use client"

import { Select as SelectPrimitive } from "@base-ui/react/select"
import { CheckIcon, ChevronDownIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { FIELD_SURFACE } from "./input"
import { POPUP_ITEM_HIGHLIGHT, POPUP_SURFACE } from "./popup-surface"

export interface SelectOption {
  label: string
  value: string
  disabled?: boolean
}

interface SelectProps {
  items: SelectOption[]
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  id?: string
  name?: string
  className?: string
  "aria-label"?: string
  "aria-invalid"?: boolean
}

/**
 * A styled, single-select dropdown driven by a simple `items` array. Wraps
 * Base UI's compound Select so call sites don't have to assemble the portal,
 * positioner, popup and list by hand.
 */
export function Select({
  items,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select…",
  disabled,
  id,
  name,
  className,
  "aria-label": ariaLabel,
  "aria-invalid": ariaInvalid,
}: SelectProps) {
  return (
    <SelectPrimitive.Root
      items={items}
      value={value as string}
      defaultValue={defaultValue as string}
      onValueChange={(next) => onValueChange?.(next as string)}
      disabled={disabled}
      name={name}
    >
      <SelectPrimitive.Trigger
        id={id}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        className={cn(
          FIELD_SURFACE,
          "flex h-10 w-full items-center justify-between gap-2 rounded-full px-4 py-1 text-sm select-none",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-popup-open:bg-card data-popup-open:border-ring/45",
          className
        )}
      >
        <SelectPrimitive.Value
          placeholder={placeholder}
          className="truncate data-[placeholder]:text-muted-foreground/70"
        >
          {(value) =>
            items.find((item) => item.value === value)?.label ?? placeholder
          }
        </SelectPrimitive.Value>
        <SelectPrimitive.Icon className="text-muted-foreground">
          <ChevronDownIcon className="size-4" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner
          sideOffset={4}
          className="z-50 outline-none select-none"
        >
          <SelectPrimitive.Popup
            className={cn(
              POPUP_SURFACE,
              "max-h-[min(var(--available-height),20rem)] min-w-[var(--anchor-width)] overflow-y-auto p-1.5"
            )}
          >
            <SelectPrimitive.List>
              {items.map((item) => (
                <SelectPrimitive.Item
                  key={item.value}
                  value={item.value}
                  disabled={item.disabled}
                  className={cn(
                    "grid cursor-default grid-cols-[1rem_1fr] items-center gap-2 rounded-md py-2 pr-3 pl-2.5 text-sm outline-none select-none data-disabled:opacity-50",
                    POPUP_ITEM_HIGHLIGHT
                  )}
                >
                  <SelectPrimitive.ItemIndicator className="col-start-1">
                    <CheckIcon className="size-3.5 text-sea" />
                  </SelectPrimitive.ItemIndicator>
                  <SelectPrimitive.ItemText className="col-start-2 truncate">
                    {item.label}
                  </SelectPrimitive.ItemText>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

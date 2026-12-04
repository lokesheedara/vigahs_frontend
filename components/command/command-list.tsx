"use client"

import * as React from "react"
import { SearchIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { filterCommands, stepIndex, type CommandGroup, type CommandItem } from "./command-filter"

interface CommandListProps<T extends CommandItem> {
  groups: CommandGroup<T>[]
  onSelect: (item: T) => void
  /** Accessible name of the search box and the results list. */
  label: string
  placeholder?: string
  emptyLabel?: string
  /** Item to highlight when the query is empty (e.g. the current branch). */
  initialActiveId?: string
  /** Extra content at a row's end: a check, a stat, a shortcut. */
  renderMeta?: (item: T) => React.ReactNode
  /** Rows to render in an accent tone (e.g. "Exit to company view"). */
  isAccent?: (item: T) => boolean
  className?: string
  listClassName?: string
}

/**
 * A searchable list of commands (ARIA combobox + listbox): type to filter,
 * arrow keys to move, Enter to run. Shared by the command palette and the
 * branch switcher; the host popover/dialog handles Escape and focus return.
 */
export function CommandList<T extends CommandItem>({
  groups,
  onSelect,
  label,
  placeholder = "Search…",
  emptyLabel = "No matches",
  initialActiveId,
  renderMeta,
  isAccent,
  className,
  listClassName,
}: CommandListProps<T>) {
  const baseId = React.useId()
  const listId = `${baseId}-list`
  const [query, setQuery] = React.useState("")

  const visible = React.useMemo(() => filterCommands(groups, query), [groups, query])
  const flat = React.useMemo(() => visible.flatMap((group) => group.items), [visible])
  // Index of each group's first row in `flat`, for the options' ids.
  const groupStarts = React.useMemo(
    () => visible.map((_, i) => visible.slice(0, i).reduce((sum, group) => sum + group.items.length, 0)),
    [visible]
  )
  const initialIndex = Math.max(0, flat.findIndex((item) => item.id === initialActiveId))
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null)
  const active = Math.min(activeIndex ?? initialIndex, Math.max(0, flat.length - 1))
  const optionId = (index: number) => `${baseId}-option-${index}`

  React.useEffect(() => {
    // jsdom has no scrollIntoView; real browsers keep the active row in view.
    document.getElementById(optionId(active))?.scrollIntoView?.({ block: "nearest" })
  })

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    const moves: Record<string, number> = { ArrowDown: 1, ArrowUp: -1 }
    if (event.key in moves) {
      event.preventDefault()
      setActiveIndex(stepIndex(active, moves[event.key], flat.length))
    } else if (event.key === "Enter" && flat[active]) {
      event.preventDefault()
      onSelect(flat[active])
    }
  }

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div className="flex items-center gap-3 border-b border-overlay/[0.06] px-5">
        <SearchIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        <input
          role="combobox"
          aria-label={label}
          aria-expanded="true"
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={flat.length > 0 ? optionId(active) : undefined}
          autoComplete="off"
          spellCheck={false}
          value={query}
          placeholder={placeholder}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(0)
          }}
          onKeyDown={handleKeyDown}
          className="h-14 w-full min-w-0 bg-transparent text-[0.9375rem] text-foreground outline-none placeholder:text-muted-foreground/70"
        />
      </div>

      <div id={listId} role="listbox" aria-label={label} className={cn("min-h-0 overflow-y-auto p-2", listClassName)}>
        {flat.length === 0 && <p className="px-3 py-8 text-center text-sm text-muted-foreground">{emptyLabel}</p>}
        {visible.map((group, groupIndex) => (
          <div key={group.id} role="group" aria-labelledby={`${baseId}-${group.id}`} className="pb-1 last:pb-0">
            <div id={`${baseId}-${group.id}`} className="px-3 pt-2.5 pb-1.5 text-xs font-medium text-muted-foreground">
              {group.heading}
            </div>
            {group.items.map((item, itemIndex) => {
              const index = groupStarts[groupIndex] + itemIndex
              return (
                <CommandRow
                  key={item.id}
                  id={optionId(index)}
                  item={item}
                  selected={index === active}
                  accent={isAccent?.(item) ?? false}
                  meta={renderMeta?.(item)}
                  onHover={() => setActiveIndex(index)}
                  onSelect={() => onSelect(item)}
                />
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}

/** Icon plate: the dark circle marks the active row, as in the sidebar. */
function iconTone(selected: boolean, accent: boolean): string {
  if (accent) return "bg-sea/10 text-sea"
  return selected ? "bg-primary text-primary-foreground" : "bg-overlay/[0.05] text-muted-foreground"
}

interface CommandRowProps {
  id: string
  item: CommandItem
  selected: boolean
  accent: boolean
  meta: React.ReactNode
  onHover: () => void
  onSelect: () => void
}

function CommandRow({ id, item, selected, accent, meta, onHover, onSelect }: CommandRowProps) {
  const Icon = item.icon
  return (
    <div
      id={id}
      role="option"
      aria-selected={selected}
      tabIndex={-1}
      onMouseMove={onHover}
      onClick={onSelect}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors select-none motion-reduce:transition-none",
        selected ? "bg-overlay/[0.05] text-foreground" : "text-muted-foreground"
      )}
    >
      {Icon && (
        <span className={cn("grid size-8 shrink-0 place-items-center rounded-full transition-colors motion-reduce:transition-none", iconTone(selected, accent))}>
          <Icon className="size-4" aria-hidden />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className={cn("block truncate font-medium", accent ? "text-sea" : "text-foreground")}>{item.label}</span>
        {item.hint && <span className="block truncate text-xs text-muted-foreground">{item.hint}</span>}
      </span>
      {meta}
    </div>
  )
}

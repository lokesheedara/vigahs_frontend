// Pure filtering and ranking behind the command list (palette, branch switcher).

import type { LucideIcon } from "lucide-react"

export interface CommandItem {
  id: string
  label: string
  /** Secondary line under the label. */
  hint?: string
  /** Extra words the search should match (synonyms, module names). */
  keywords?: readonly string[]
  icon?: LucideIcon
}

export interface CommandGroup<T extends CommandItem = CommandItem> {
  id: string
  heading: string
  items: T[]
}

const SCORE_PREFIX = 4
const SCORE_WORD_START = 3
const SCORE_SUBSTRING = 2
const SCORE_KEYWORD = 1

function normalise(text: string): string {
  return text.toLocaleLowerCase("en-SG").trim()
}

function termScore(term: string, label: string, keywords: string): number {
  if (label.startsWith(term)) return SCORE_PREFIX
  if (label.split(/\s+/).some((word) => word.startsWith(term))) return SCORE_WORD_START
  if (label.includes(term)) return SCORE_SUBSTRING
  if (keywords.includes(term)) return SCORE_KEYWORD
  return 0
}

/**
 * How well an item matches a query: 0 means no match. Every whitespace
 * separated term must match the label, hint or keywords; label matches rank
 * above keyword matches, and prefixes above substrings.
 */
export function scoreCommand(item: CommandItem, query: string): number {
  const terms = normalise(query).split(/\s+/).filter(Boolean)
  if (terms.length === 0) return 1
  const label = normalise(item.label)
  const keywords = normalise([item.hint ?? "", ...(item.keywords ?? [])].join(" "))
  let total = 0
  for (const term of terms) {
    const score = termScore(term, label, keywords)
    if (score === 0) return 0
    total += score
  }
  return total
}

/**
 * Keep the items matching `query`, best first within each group, and drop
 * groups left empty. Group order is preserved so results stay predictable.
 */
export function filterCommands<T extends CommandItem>(
  groups: CommandGroup<T>[],
  query: string
): CommandGroup<T>[] {
  if (!query.trim()) return groups.filter((group) => group.items.length > 0)
  return groups
    .map((group) => ({
      ...group,
      items: group.items
        .map((item, index) => ({ item, index, score: scoreCommand(item, query) }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score || a.index - b.index)
        .map((entry) => entry.item),
    }))
    .filter((group) => group.items.length > 0)
}

/** Step an active index by `delta`, wrapping at both ends. */
export function stepIndex(current: number, delta: number, length: number): number {
  if (length === 0) return 0
  return (((current + delta) % length) + length) % length
}

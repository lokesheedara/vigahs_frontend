// Pure assembly of the branch switcher's options.

import { Building2, Globe } from "lucide-react"

import type { CommandGroup, CommandItem } from "@/components/command/command-filter"
import { formatMoney } from "@/src/lib/format"
import type { Branch, Employee } from "@/src/types/domain"
import type { PettyCashBalance } from "@/src/types/petty-cash"

/** Option id for the company-wide view. */
export const COMPANY_OPTION_ID = "company"

export interface BranchOption extends CommandItem {
  /** null = the company-wide view. */
  branch: Branch | null
}

interface SwitcherInput {
  branches: Branch[]
  /** Optional, for the small per-branch stat line. */
  employees?: Employee[]
  balances?: PettyCashBalance[]
}

function countActiveStaff(employees: Employee[] | undefined): Map<string, number> | undefined {
  if (!employees) return undefined
  const map = new Map<string, number>()
  for (const e of employees) if (e.is_active) map.set(e.branch_id, (map.get(e.branch_id) ?? 0) + 1)
  return map
}

/** "8 staff · S$4,500.00 float", prefixed "Inactive ·"; the address while stats load. */
export function branchStatLine(branch: Branch, staff: number | undefined, cash: string | undefined): string {
  const stats: string[] = []
  if (staff !== undefined) stats.push(`${staff} staff`)
  if (cash !== undefined) stats.push(`${formatMoney(cash, branch.currency)} float`)
  const detail = stats.length > 0 ? stats.join(" · ") : branch.address
  return branch.is_active ? detail : `Inactive · ${detail}`
}

/** Company view first, then branches (active first, by name) with a stat line each. */
export function buildBranchSwitcherGroups({ branches, employees, balances }: SwitcherInput): CommandGroup<BranchOption>[] {
  const staffBy = countActiveStaff(employees)
  const cashBy = balances ? new Map(balances.map((b) => [b.branch_id, b.balance])) : undefined
  const sorted = [...branches].sort(
    (a, b) => Number(b.is_active) - Number(a.is_active) || a.name.localeCompare(b.name)
  )

  return [
    {
      id: "company",
      heading: "Company",
      items: [
        {
          id: COMPANY_OPTION_ID,
          label: "Company-wide view",
          hint: `All ${branches.length} ${branches.length === 1 ? "branch" : "branches"}`,
          icon: Globe,
          keywords: ["all", "root", "everyone", "exit"],
          branch: null,
        },
      ],
    },
    {
      id: "branches",
      heading: "View as branch",
      items: sorted.map((branch) => ({
        id: branch.id,
        label: branch.name,
        hint: branchStatLine(
          branch,
          staffBy && (staffBy.get(branch.id) ?? 0),
          cashBy && (cashBy.get(branch.id) ?? "0")
        ),
        icon: Building2,
        keywords: [branch.address],
        branch,
      })),
    },
  ]
}

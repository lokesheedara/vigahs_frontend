// hooks/use-currency.ts
import { useCallback, useMemo } from "react";

import { useAuth } from "@/src/hooks/use-auth";
import { useBranch, useBranches } from "@/src/hooks/use-branches";
import { useBranchScope } from "@/src/hooks/use-branch-scope";
import { DEFAULT_CURRENCY } from "@/src/lib/currency";
import { formatMoney } from "@/src/lib/format";

export interface CurrencyContext {
  /**
   * The currency the console's current scope is in: the scoped branch's, or,
   * on the company-wide view, the one every branch shares. `null` when the
   * branches use different currencies, so a sum across them has no currency.
   */
  scopeCurrency: string | null;
  /** The currency of one branch (the scope's when no branch is given). */
  currencyOf: (branchId?: string | null) => string | null;
  /**
   * The one currency a set of branches shares, for a sum across them; `null`
   * when they differ. An empty set falls back to the scope's currency.
   */
  sharedCurrency: (branchIds: readonly string[]) => string | null;
  /** Format an amount in a branch's currency (the scope's when omitted). */
  money: (value: string | null | undefined, branchId?: string | null) => string;
}

/**
 * Each branch keeps its books in its own currency. This resolves which one an
 * amount is shown in. Until the branches have loaded, amounts show in the
 * default currency.
 *
 * A root admin reads the branch list; a branch admin only their own branch.
 * The list is deliberately not loaded for a branch admin: screens rely on its
 * cache staying empty for them (a disabled query still returns cached data).
 */
export function useCurrency(): CurrencyContext {
  const { isRoot, branchId } = useBranchScope();
  const { user } = useAuth();
  const list = useBranches(isRoot);
  const own = useBranch(isRoot ? undefined : user?.branch_id ?? undefined);
  const branches = isRoot ? list.data : own.data ? [own.data] : undefined;

  const byBranch = useMemo(
    () => new Map((branches ?? []).map((branch) => [branch.id, branch.currency])),
    [branches],
  );

  const scopeCurrency = useMemo(() => {
    if (branchId) return byBranch.get(branchId) ?? DEFAULT_CURRENCY;
    const used = new Set(byBranch.values());
    if (used.size === 0) return DEFAULT_CURRENCY;
    return used.size === 1 ? [...used][0] : null;
  }, [branchId, byBranch]);

  const currencyOf = useCallback(
    (id?: string | null) => (id ? byBranch.get(id) ?? scopeCurrency : scopeCurrency),
    [byBranch, scopeCurrency],
  );

  const sharedCurrency = useCallback(
    (ids: readonly string[]) => {
      if (ids.length === 0) return scopeCurrency;
      const used = new Set(ids.map((id) => currencyOf(id)));
      return used.size === 1 ? [...used][0] : null;
    },
    [currencyOf, scopeCurrency],
  );

  const money = useCallback(
    (value: string | null | undefined, id?: string | null) => formatMoney(value, currencyOf(id)),
    [currencyOf],
  );

  return { scopeCurrency, currencyOf, sharedCurrency, money };
}

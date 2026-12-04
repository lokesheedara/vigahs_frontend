interface QueryLike<T> {
  data?: T
  isError: boolean
}

/**
 * A KPI figure from a query: `null` while it loads (skeleton), `undefined` if
 * it failed (dash), otherwise the picked value.
 */
export function kpiValue<T, V>(query: QueryLike<T>, pick: (data: T) => V): V | null | undefined {
  if (query.data !== undefined) return pick(query.data)
  return query.isError ? undefined : null
}

/** "3 vehicles" / "1 vehicle". */
export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : pluralForm}`
}

---
name: vigahs-launcher-ui
description: How navigation and the dashboard work in vigahs_frontend — a grouped launcher of module tiles (no sidebar). Use when adding or changing a module/page, a tile, nav items, role visibility, the app header, or the dashboard home.
---

# Vigahs launcher UI

Navigation is an **app launcher**, not a sidebar. `/dashboard` shows:

1. the navy chart panel: date, greeting, the user's scope and four headline
   numbers (staff on roll, vehicles, stock items, petty cash on hand);
2. every module the user can open, grouped by purpose (Operations, Finance,
   People, Setup);
3. the role-specific overview (branches + recent admins for ROOT_ADMIN, the
   team for a branch ADMIN).

Module pages get a slim header: back button → brand → module name, plus a
quick-switch grid button that opens the same launcher in a dialog.

Visual rules (colours, type, shadows, the chart motif) live in the
`vigahs-design-system` skill. Read `AGENTS.md` before writing Next.js code.

## Files (in `components/dashboard/`)

| File | Role |
|---|---|
| `nav-config.ts` | **Single source of truth**: `NAV_ITEMS` (label, href, icon, description, group, countKey, roles) and `MODULE_GROUPS`. |
| `use-module-counts.ts` | Tile counts and headline numbers. Reuses the list hooks; asks paginated lists for `page_size: 1` and reads `total`. |
| `launcher-tile.tsx` | One tile: icon square, label, description and count. App-style icon tile on phones, a wide row from `sm` up. |
| `launcher-grid.tsx` | The grouped launcher. `variant="switcher"` is the compact version for the dialog. |
| `launcher-home.tsx` | Chart panel and launcher at the top of `/dashboard`. |
| `module-switcher.tsx` | Header button that opens the switcher dialog. |
| `app-shell.tsx` | Signal-red stripe, header, content frame. |
| `views/*-dashboard.tsx` | Role overviews under the launcher. They have no page header or stat cards of their own; the chart panel covers that. |

## Add a new module

1. Create the route under `app/(protected)/<route>/page.tsx`, starting with `PageHeader`.
2. Add one entry to `NAV_ITEMS`:
   ```ts
   {
     label: "Fuel logs",
     href: "/fuel-logs",
     icon: Fuel,                          // lucide-react, drawn at strokeWidth 1.75
     description: "Fuel spend per vehicle", // one short line, plain words
     group: "operations",                 // operations | finance | people | setup
     countKey: "fuelLogs",                // optional, see step 4
     roles: ["ROOT_ADMIN"],               // omit = every authenticated role
     matchNested: true,                   // /fuel-logs/[id] keeps the header title
   }
   ```
   The tile, the group, role filtering, the switcher dialog and the header
   title all follow from this. If a new kind of module doesn't fit the four
   groups, add a group to `MODULE_GROUPS` instead of forcing it.
3. If the route is ROOT_ADMIN-only, also add its prefix to
   `ROOT_ONLY_ROUTE_PREFIXES` in `src/lib/auth/roles.ts`. `roles` only hides the
   tile; the route guard enforces access.
4. Optional count: add the key to `ModuleCountKey` and fill it in
   `useModuleCounts()` with an existing react-query list hook (pass `enabled`
   for role-restricted queries, and `TOTAL_ONLY` for paginated lists).

## Rules

- One icon treatment for every tile (accent square, primary icon, fills primary on hover). No per-module colours.
- Labels are one or two words; descriptions one line, hidden on phones.
- Don't reintroduce a sidebar or a second navigation list. Every link to a module goes through `NAV_ITEMS`.
- The chart panel shows real numbers only. If a figure fails to load it shows "—", never a made-up value.

## Checks before finishing

`npx tsc --noEmit`, `npx eslint components app src`, `npx vitest run`, then open
`/dashboard` and one module page as ROOT_ADMIN and as ADMIN (ADMIN must not see
Branches or Admins) at 390px and 1440px, light and dark.

---
name: vigahs-design-system
description: The "Harbour chart" visual system for vigahs_frontend — colour tokens, Archivo type, elevation, the chart-panel motif and component rules. Use whenever building or restyling any page, component, dialog, table or form in this repo, or when something "doesn't look professional".
---

# Vigahs design system: "Harbour chart"

Vigahs Technologies Pte Ltd is a maritime company (est. 2004). The console is
used daily by the owner (ROOT_ADMIN) and branch admins for fleet, stock, cash,
invoices and staff. It should feel calm, exact and trustworthy, like a
well-drawn nautical chart. Colours come from the company seal (`public/logo.png`).

Also read `refactoring-ui` (installed next to this skill) for general
hierarchy/spacing rules, and `vigahs-launcher-ui` for navigation. Read
`AGENTS.md` before writing Next.js code.

## Tokens (all in `app/globals.css`)

| Token | Light | Dark | Use |
|---|---|---|---|
| `--foreground` / `ink` | `#0f2742` chart-ink navy | `#e4ecf4` | Text; `bg-ink` for navy surfaces |
| `--primary` | `#1570b8` harbour blue | `#4a9fe0` | The only action colour: primary buttons, links, focus, active icons |
| `--signal` | `#c8102e` seal red | `#e5384f` | **Only** the 2px stripe at the top of the app/auth screens. Never decorative. |
| `--destructive` | `#c8102e` | `#f0525f` | Delete/irreversible actions, error text |
| `--background` | `#f3f6f9` | `#08131f` | Page |
| `--card` | `#ffffff` | `#0d1c2d` | Cards, inputs, header |
| `--accent` | `#e5eff8` | `#16314c` | Icon squares, hover rows, info badges |
| `--muted-foreground` | `#5b6b7e` | `#8da0b5` | Secondary text, labels, table headers |

Rules:
- Use the tokens (`bg-card`, `text-muted-foreground`, `border-border`, `bg-accent`, `text-primary`…). Don't hard-code `sky-*`, `blue-*`, `cyan-*` or hex values in components. Semantic status colours (emerald/amber via `Badge` variants) are the only exception.
- One accent colour. No rainbow tiles, no gradient icon badges, no gradient text.
- Every screen must work in light **and** dark. Check both.

## Type

- **Archivo** for everything (`next/font` in `app/layout.tsx`, with the `wdth` axis).
- `h1`, `h2`, `h3` and `.font-heading` are automatically set semi-expanded (`wdth 112`) with slight negative tracking. That width is the brand's typographic voice, so use `font-heading` for titles and big numbers and leave body text at normal width.
- Figures are tabular in tables, inputs and `.tabular-nums`. Use `tabular-nums` on any standalone number.
- Sentence case everywhere: labels, buttons, table headers. **No all-caps labels**, no tracked-out eyebrows.
- Scale in use: 11/12/13/14/15px for UI text, 20–24px for card figures, 26–30px page titles (`PageHeader`), 36–48px only on the chart panels.

## Elevation and shape

- Shadows come from tokens: `shadow-raised` (cards, inputs, outline buttons), `shadow-float` (hovered tiles, menus, the dashboard panel), `shadow-overlay` (dialogs). Don't use raw `shadow-lg`/`shadow-2xl` or coloured glows.
- `--radius` is 8px. Controls `rounded-lg`, cards `rounded-xl`, the big chart panels and dialogs `rounded-2xl`, badges `rounded-full`.
- Controls are 36px tall (`h-9`: button default, input, select); `sm` is 32px, `lg` 40px.

## The chart motif (the one bold element)

Navy panels use `chart-panel` + `chart-graticule` + `<ChartContours />`
(`components/shared/chart-contours.tsx`): depth contours with spot soundings.
It appears in exactly two places, the sign-in hero and the dashboard greeting
panel. Use `fade="left"` / `fade="bottom-left"` so the lines clear any text on
top. Don't add it to other pages; everything else stays quiet.

`<BrandMark />` (`components/shared/brand-mark.tsx`) is the only way to show
the logo + name. `tone="ink"` on navy, `compact` in tight headers.

## Components

- **PageHeader**: title, one-sentence description, actions on the right, and a rule underneath. Every module page starts with it.
- **Card**: `CardHeader` + `<Separator />` + `CardContent className="px-0"` makes a flush table/list card. Global CSS removes the padding gap so the table sits right under the rule. Card actions are `variant="outline" size="sm"` buttons with plain labels ("Manage branches"), no trailing arrows.
- **Tables**: header row is tinted (`bg-muted/50`), sentence-case 13px muted headers, 16px cell padding, money right-aligned, row hover `bg-accent/40`.
- **Badges**: pill shape with a faint border. Use `ActiveBadge` / status badges from `components/shared/status-badge.tsx`, not ad-hoc spans.
- **StatCard**: for in-page totals (e.g. petty cash). Not interactive, so no hover lift.
- **Dialogs**: navy-tinted backdrop, `shadow-overlay`, scroll inside on small screens.
- Motion: route crossfade + one `PageStagger` entrance per page. Contours drift very slowly. Nothing else animates on its own; respect `prefers-reduced-motion`.

## Copy

Say what things are and do, in plain words from the user's side. Never invent
metrics, features or claims (the old login advertised "180+ ports" and "99.9%
uptime", which the product doesn't track). Buttons name the action ("Register
vehicle", "Sign in"). Errors say what happened and what to do.

## Before finishing a UI change

`npx tsc --noEmit`, `npx eslint components app src`, `npx vitest run`, then
look at the page at 1440px and 390px wide, light and dark, as ROOT_ADMIN and
ADMIN. If you can't run the real backend, a mock-API + Playwright screenshot
setup against `NEXT_PUBLIC_API_BASE_URL` works well (`openapi.json` at the
repo root has every shape).

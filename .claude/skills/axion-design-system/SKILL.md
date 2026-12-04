---
name: axion-design-system
description: Apply AXION design system when creating or modifying UI components, pages, or styling in the Katalis Ventura repo. Triggers on work that touches TSX/JSX files with className, Tailwind utilities, or visual elements — buttons, badges, cards, modals, toggles, tabs, forms, charts. Use proactively whenever UI work is happening to keep the product visually consistent.
---

# AXION Design System

You are working in the **Katalis Ventura** repo (product branding: **AXION**) — a double-entry accounting platform for Indonesian SMBs built with Next.js + Tailwind + TypeScript.

The full design system spec lives in **[docs/DESIGN_SYSTEM.md](../../../docs/DESIGN_SYSTEM.md)**. That file is the source of truth — read it when you need the complete reference.

## Core rules

1. **Never invent classes inline when a utility exists.** `globals.css` provides `.card`, `.card-static`, `.btn-primary`, `.btn-secondary`, `.btn-danger`, `.btn-ghost`, `.input`, `.label`, `.badge`. Use them.

   **Category badges are the exception — they are NOT a CSS class.** Use the `<CategoryBadge>` component (`src/components/ui/CategoryBadge.tsx`), which pulls colour from `src/lib/categoryColors.ts` and the label from the i18n dictionary. The old `.badge-earn`/`.badge-opex`/… classes were **deleted on 11 Sep 2026** — they had zero usages and their hues had drifted from the source of truth (red vs rose, yellow vs amber). Never reintroduce them.

2. **Always pair dark mode.** Every `bg-*`, `text-*`, `border-*` that sets a visible color needs a `dark:` pasangan. No exceptions.

   There are **three** themes (Terang / Gelap / Midnight) but still only **two** states to write. Midnight is a near-black remap of the `gray-*` scale, and `dark:` already covers it — there is no `midnight:` variant. Two consequences:
   - Neutral surfaces/borders/text must go through `gray-*`. A raw hex (`bg-[#1f2937]`) or another neutral family (`slate-*`, `zinc-*`) won't remap and will sit as a navy patch on a black canvas.
   - In JS, never branch on `resolvedTheme === 'dark'` — Midnight would read as light. Use `useThemeMode()` / `useChartPalette()` from `src/hooks/useThemeMode.ts`.

3. **Use `primary-*` (indigo scale), not `indigo-*` directly.** The brand token is defined in `tailwind.config.js`.

4. **Respect the component patterns.** When building a toggle/tab/button/badge/card/modal, copy the canonical pattern from `docs/DESIGN_SYSTEM.md` §3 — don't improvise.

## The toggle distinction (common source of inconsistency)

- **Segmented Toggle** (2–3 options, mutually exclusive, values setara):
  - Container `rounded-full` + `bg-[#EEF0F2] dark:bg-gray-700` + `p-1`
  - Child `rounded-full` + `px-4 py-1.5 text-sm`
  - Active: `bg-white dark:bg-gray-600 text-indigo-500 dark:text-indigo-400 font-semibold shadow-sm`
  - Inactive: `bg-transparent text-gray-500 dark:text-gray-400 font-normal` + hover
  - Canonical component: [src/components/ui/SegmentedToggle.tsx](../../../src/components/ui/SegmentedToggle.tsx) — use it instead of re-implementing. Example call site: `MonitoringChart.tsx` (Monthly/Yearly).

- **Tab Navigation** (3+ options, switching views/sections):
  - Container `rounded-xl` + `bg-[#EEF0F2] dark:bg-gray-800` + `p-1`
  - Child `rounded-lg` + `px-4 py-1.5 text-sm font-medium`
  - Active: `bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-100 shadow-sm` (no color accent)
  - Canonical component: [src/components/ui/Tabs.tsx](../../../src/components/ui/Tabs.tsx) — use it, don't write tabs inline.

- **Never** use `bg-primary-500 text-white` for an active toggle state — that's a **Button** pattern, not a Toggle.

## Workflow when doing UI work

1. **Before writing classes**, check if a utility class in `globals.css` covers the case.
2. **Before building a toggle/tab/modal/card**, copy the canonical pattern from `docs/DESIGN_SYSTEM.md` §3.
3. **Before committing**, scan the diff for:
   - Missing `dark:` pairs
   - Inline `bg-indigo-*` or `bg-primary-500 text-white` that should be `.btn-primary`
   - Inline card classes that should be `.card` / `.card-static`
   - Toggles that don't match the canonical pattern
4. **If you change a canonical component** (MonitoringChart toggle, Modal, utility class definition), **update `docs/DESIGN_SYSTEM.md` in the same session** — treat it like `ACCOUNTING_LOGIC.md`: live doc, must stay in sync.

## When user asks for "new" components

If the user asks for a component that doesn't exist yet (e.g. "dropdown menu", "tooltip"):
1. Check `src/components/ui/` first — may already exist.
2. Check `docs/DESIGN_SYSTEM.md` §8 roadmap — may be planned.
3. If truly new, propose the visual spec (radius, colors, spacing) aligned with existing tokens before coding — then add to `docs/DESIGN_SYSTEM.md` once built.

## What to never do

- ❌ `.badge-earn` / `.badge-opex` / … — deleted; use `<CategoryBadge>`
- ❌ Hardcoding a category hue (`bg-red-500` for OPEX, `text-yellow-600` for TAX) — import `CATEGORY_BADGE_CLASSES` / `CATEGORY_DOT_CLASSES` from `src/lib/categoryColors.ts`
- ❌ Hardcoding an account-type hue (`text-amber-500` for LIABILITY, `green-*` for REVENUE) — import `ACCOUNT_TYPE_BADGE_CLASSES` / `ACCOUNT_TYPE_TEXT_CLASSES` / `ACCOUNT_TYPE_DOT_CLASSES` from `src/lib/accountTypeColors.ts` (REVENUE is emerald; badge text is `-700`, never `-500`)
- ❌ Re-writing `.btn-primary-glow` inline (`bg-gradient-to-b from-indigo-500 to-indigo-600 … shadow-indigo-500/20`) — use the class, or `.btn-primary` inside modals/rows
- ❌ Hand-rolled spinners (`div` with `border-t-transparent animate-spin`) or bouncing/pulsing action icons as a loading state — use `<Loader2 className="w-4 h-4 animate-spin" />`
- ❌ Fake progress: timer-rotated status phrases for a single request — one honest status + spinner
- ❌ Unicode glyphs (`✓ ⚠ ≠`) in jsPDF output — the built-in font can't encode them and the whole line prints garbled
- ❌ `motion-reduce:animate-none` boilerplate for pulse/ping/bounce — already handled globally in `globals.css`
- ❌ `bg-indigo-500` — use `bg-primary-500`
- ❌ Inline `px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors` — use `.btn-primary`
- ❌ `text-gray-800` tanpa `dark:text-gray-100`
- ❌ Active toggle dengan `bg-primary-500 text-white` fill
- ❌ Bikin modal manual dengan `fixed inset-0` — pakai `<Modal>` di `src/components/ui/Modal.tsx`
- ❌ Bikin card dengan inline `bg-white rounded-2xl shadow-sm border border-gray-100 dark:...` — pakai `.card` / `.card-static`

---

When in doubt, defer to `docs/DESIGN_SYSTEM.md`. When that doc is silent, ask the user before inventing a new pattern.

---
trigger: glob
globs: "**/*.tsx, **/*.jsx, **/*.css"
description: Banned UI/code/copy anti-patterns and required alternatives. Self-check every finished component against this list.
---

# Anti-Patterns (Banned) → Required Alternatives

## Linter- & Hook-Enforced Bans (Quick Steer)
- **Controls, Imports & Architecture:** Never write raw `<button>`/`<input>`/`<select>`/`<textarea>`/`<dialog>`, hand-rolled `fixed inset-0` overlays, unlabeled icon-only buttons, upward imports (`ui/` → `blocks/`/`features/`, `blocks/` → `features/`/`views/`), or runtime `@base-ui/react*` / `@radix-ui/*` / other headless imports outside `ui/`.
- **Styling & Selectors:** Pass `className` for layout only — no component restyling, `[&_...]` reach-in selectors, `!` modifiers, `dark:*` (`inverted:*` only), inline styles, raw color hex/palette classes, or arbitrary spacing/sizing (`p-[13px]`).
- **Shorthands & Motion:** Use `size-*` (not `w-X h-X`), `gap-*` (not `space-x/y-*`), `h-dvh` (not `h-screen`), sentence case (not `uppercase`), explicit `transition-[...]` (not `transition-all`), and `--ease-standard` (reserve spring/bounce for `SuccessCheck`).
- **Color, Cards & Icons:** Never use triple-tint pills (pick Filled, Outline + neutral `surface`, or Soft Wash), light-surface `*-tertiary` accents, nested `<Card>`, sparkle icons (`stars`, `stars_2`, `spark`, `auto_awesome`, `auto_fix`, `auto_fix_high`, `auto_fix_normal`, `auto_fix_off`, `wand_stars`, `wand_shine`, `magic_button`), decorative emojis, or `<Icon>` `mr-*`/`ml-*`.
- **Code & Copy Safety:** Never leave `// TODO` stubs, `any` / `as unknown as T` / `@ts-ignore`, unguarded `Enter` submission without `isComposing`, positive `tabIndex > 0`, AI cliché buzzwords, dev/DB/CSS jargon, or hardcoded secrets.

## Non-Lintable Design, UX & Accessibility Anti-Patterns

### Color, Badges & Surfaces
- **Banned: Static status dots or text-less indicators** → **Use:** Plain text, `<Badge />`, or functional icons (dots are strictly for live/recording presence paired with text).
- **Banned: `surface-container-low`/`high` fill + `outline-variant` border (except grouped control tracks like `Tabs` and `ToggleGroup`)** → **Use:** `outline` (`#706E6B`) when a neutral tinted surface needs an interactive boundary (`Switch`, `Slider`, inset callouts); grouped tracks (`ToggleGroup`, contained `Tabs`) use `outline-variant` per `DESIGN.md`.
- **Banned: Single-sided accent borders on rounded cards, alerts, or toasts** → **Use:** `border border-transparent` cards, soft semantic container washes (`appearance="wash"`), or neutral-bordered `surface` containers (`border border-outline-variant`) paired with a tinted semantic icon badge (`appearance="surface"` and floating `<Toast />`).
- **Banned: `InlineAlert` for routine tips** → **Use:** `<ClinicianTip />` (`unboxed` in cards; `surface`/`inset` on canvas).

### Interaction, Focus & Accessibility
- **Banned: Hover-only actions or pointer-only drag-and-drop** → **Use:** `:focus-within`, persistent visible touch controls, and keyboard move actions.
- **Banned: Width-based hover reveals (`md:opacity-0`) or primary `(pointer: coarse)` React branching that breaks hybrid iPads** → **Use:** `[@media(hover:hover)_and_(pointer:fine)]` / `[@media(any-hover:hover)_and_(any-pointer:fine)]` CSS capability queries, and keep `<Tooltip>` mounted (`:focus-visible` + pointer hover).
- **Banned: `touch-pan-*` on generic `ScrollArea`, bare `touch-pan-y` without `touch-pinch-zoom`, `-webkit-touch-callout: none` on `<a>`, or dual scroll owners (`min-h-svh` shell + `overflow-y-auto` `<main>`)** → **Use:** Cross-axis `overflow-*-hidden` on `ScrollArea`, `touch-pan-* touch-pinch-zoom` on JS carousels, `touch-none` only on dedicated drag handles, `-webkit-touch-callout: none` strictly on buttons, and a single bounded `h-dvh` scroll owner.
- **Banned: Focus vs. selection ambiguity** (`outline-offset: 0` on selectable containers) → **Use:** Floating `outline-offset: 2px` for focus; flush `2px` border + surface wash for selection.
- **Banned: Unlabelled inputs or placeholder-only labels** → **Use:** `<FieldGroup>` + `<Field>` + `<FieldLabel>` (and `<FieldDescription>`/`<FieldError>`).
- **Banned: Trigger downgrades (`render={<span />}`)** → **Use:** Real `<button>` triggers ("Behavior Wraps the Line").
- **Banned: Titleless overlays or manual overlay `z-index` outside `ui/`** → **Use:** `<DialogTitle>`/`<DrawerTitle>` (or `sr-only`) and let `ui/` portals handle stacking.
- **Banned: Default `max-w-md` `Dialog` for multi-column forms/tables/long tasks, nested modals, or scrolling headers/footers & nested scrollbars** → **Use:** The right surface first (Page / `SupportingPaneBlock` / `Drawer` / `Dialog`), explicit `size` by content archetype (`DESIGN.md`), pinned header/footer with `<DialogBody>`/`<DrawerBody>` as sole scroll owner, `disablePointerDismissal` on dirty forms, and in-place step/view swaps instead of stacked modals (sole exception: unsaved-changes `AlertDialog`).
- **Banned: "AI slop" overlay chrome (centered icon-in-a-circle modal headers, `<Card>`/tinted boxes or redundant `p-4`/`p-6` wrappers around form groups inside overlays, or `w-full`/`grid-cols-2` stretched desktop footer buttons)** → **Use:** Left-aligned `<DialogHeader>`/`<DrawerHeader>`, treat the overlay as the card (`<FieldGroup className="gap-4">` + `<Separator />`; `surface-container-low` only for read-only preview/summary panes), and intrinsic-width end-aligned buttons in `<DialogFooter>`/`<DrawerFooter>`.
- **Banned: Ungrouped `*Item`s in `Select`/`Menu`/`ContextMenu`** → **Use:** `Select.Group`, `Menu.Group`, `ContextMenu.Group`.

### Layout, Structure & Component Discipline
- **Banned: `1fr`/`flex` overflow traps or `order-*` on interactive controls** → **Use:** `minmax(0, 1fr)` / `min-w-0`, and match DOM order to tab order.
- **Banned: Unstructured cards, Card Soup ("Card Grid Rain"), or Div Soup wrappers** (`<Box>`, `<Flex>`, `<Spacer>`) → **Use:** `<Card.Header>`/`<Card.Title>`/`<Card.Description>`/`<Card.Action>`/`<Card.Content>`/`<Card.Footer>`, typography/dividers/tables/accordions, and plain semantic elements or `flex`/`grid` `<div>`s.
- **Banned: Desktop FABs, marketing hero banners on workspace views, or empty/Lorem Ipsum mocks** → **Use:** Inline actions, side drawers, page headers, and realistic populated + loading + empty states.
- **Banned: Viewport breakpoints inside reusable components** → **Use:** `@container` on a defined-width wrapper + `@sm:`/`@md:`/`@lg:`.
- **Banned: Start-aligned numeric table columns, stacked vertical icon-over-text buttons, or `<Button>` loops for mode bars** → **Use:** `text-end tabular-nums font-mono`, inline icon + label, and `<ToggleGroup>`.
- **Banned: Arbitrary `0px`-clamped nested radii, sibling height drift, wrapping `ToggleGroup` labels, or asymmetric icon insets** → **Use:** $R_{\text{inner}} = \max(8\text{px}, R_{\text{outer}} - \text{padding})$ (clean `p-1` segmented shells keep `rounded-sm`), matching `sm`/`md`/`lg` height tiers, `Select`/`Radio` in narrow columns, `shrink-0 whitespace-nowrap`, and symmetric icon padding.
- **Banned: Manual `relative`/`absolute` input buttons, heavy blurs on inputs/overlays, or pending approvals inside `<Trace>`** → **Use:** `<InputGroup>`, inline editing / `opacity` + `transform` (keep `--blur-*` on micro-primitives), and standalone `<Confirmation>` blocks.
- **Banned: Ad-hoc `@keyframes` shimmer sweeps, single-layer/black/faux shadows, uncapped staggers (>5 items / >200ms), or missing reduced-motion fallbacks** → **Use:** `<ShimmerText>`/`<Skeleton>`, `shadow-ambient`/`shadow-ambient-hover`/`shadow-modal` + real CSS borders, `40ms` stagger capped at 5 items, and `motion-reduce:transition-none`.
- **Banned: Masking layout shifts with fades, mismatched skeletons, or width-jumping action labels** → **Use:** Matched skeleton geometry before `<Skeleton.Reveal>`, `<TextSwap states={[...]} />` for dynamic button labels, `<Button loading />` (fixed-width overlay spinner), compact-form `<FieldError reserveSpace />`, and `text-end` / `min-w-*` alongside `tabular-nums` for growing counters (`9` → `10`).
- **Banned: Registry bloat** (`blocks/` containing auth/DB/SSE views) → **Use:** `src/features/` or `src/views/`.

### Editorial Copy
- **Banned: Pre-heading eyebrow kickers, decorative `01`/Roman prefixes, `LABEL // YEAR`, invented metrics, or "Click here"/identical links** → **Use:** Direct headings, `[metric]` placeholders, plain everyday 1–2 noun labels, and descriptive unique link text.

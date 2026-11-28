# Groundmap design system

The system every page and component follows. The tokens live in `src/app/globals.css`; this file says what they mean and how to use them.

## Direction

An instrument kept by careful people: calm surfaces cut from one sheet, thin rules instead of shadows, one type family, and colour only where it carries meaning. It should feel like a tool a senior engineer trusts the first time they use it. The product is the picture: every visual on the site is drawn from the real graph.

Built on shadcn/ui over Base UI (accessible primitives copied into `src/components/ui`), cmdk for search and Sonner for toasts.

## Colour

Three meanings, never swapped:

| Meaning | Token | Used for |
| --- | --- | --- |
| **You**: what you still need, your next step | `learn`, `learn-ink` (text), `learn-soft` (fill) | "To learn" state, "Start here", the next step |
| **Known** | `known`, `known-ink`, `known-soft` | Concepts you can explain or have used |
| **The system**: the concept you picked, selection, focus | `target`, `on-target`, `target-soft` | The chosen concept, selected rows and nodes, focus rings, links inside docs |

Neutrals: `paper` (ground), `paper-2` (panels, bands, canvases), `paper-3` (hover and pressed fills, inline code), `ink`, `ink-2`, `ink-3` (three text levels), `rule`, `rule-2` (dividers and control borders). The primary action is ink-filled: near-black in light mode, near-white in dark. `bad` is for errors only.

Light and dark are designed separately on one hue (250). Dark elevation is lightness, never a shadow.

## Type

- **Host Grotesk** for everything people read. Headings at 500, tight tracking; body at 400, 16px, line height 1.6.
- **Atkinson Hyperlegible Mono** only for what the system wrote: URLs, ids, keyboard keys, figures in tables. Never a label, a heading or a button.

| Step | Size | Use |
| --- | --- | --- |
| `text-display` | 40 to 68px fluid | The landing headline only |
| `text-h1` | 30 to 42px fluid | Page titles |
| `text-h2` | 24 to 32px fluid | Section heads |
| `text-h3` | 19px | Sub-heads, panel titles |
| `text-lead` | 17 to 19px | The line under a title |
| base | 16px | Body |
| `text-sm` / `text-xs` | 14 / 13px | Labels, captions, table heads, meta |

Labels, table heads and tags are sentence case, untracked, a step smaller. No eyebrows, no tracked capitals.

## Space and layout

4px base. Controls are 32 (sm), 40 (default) and 48px (lg) tall. One container, `wrap`: max 80rem, gutters 16, 24 and 40px. Sections on marketing pages sit 80 to 128px apart; app screens are dense and use panels.

Radius: 6px on controls, 10px on panels and dialogs. One radius per nesting level.

## Surfaces

A panel is a 1px `rule` border around `paper` or `paper-2`. Panels that sit together share one border and are divided by 1px rules. No card inside a card. Popovers (dialogs, the command palette, toasts) carry `shadow-pop` in light and a `rule-2` ring in dark.

## Motion

State, not decoration: `dur-micro` (120ms) for hover and press, `dur-short` (220ms) for panels and view changes, on `ease-out`. Only `transform`, `opacity` and colours animate. Every animation has a reduced-motion fallback, and nothing reveals on scroll.

## Components and their eight states

Every control is designed in: default, hover, focus-visible (2px `ring`, offset 2px, instant), active (pressed), disabled (55% opacity, not-allowed cursor), loading (`aria-busy`, a skeleton in the shape of what is coming), selected (`aria-pressed`, `aria-checked`, `aria-current`) and invalid (`bad` border and message).

| Component | File | Notes |
| --- | --- | --- |
| Button: primary, outline, ghost, link | `ui/button.tsx` | One primary per screen |
| Segmented control | `ui/segmented.tsx` | Map and List, docs fields, stack filter |
| Level picker | `learn/level-picker.tsx` | A radio group with arrow keys |
| Status glyph | `path/state-glyph.tsx` | Shape carries the state (tick, ring, ringed point), so colour is never the only signal |
| Tag | `ui/tag.tsx` | Status only: Checked, Not yet checked, Start here |
| Command palette | `command-palette.tsx` | ⌘K or / from anywhere |
| Dialog | `ui/dialog.tsx` | First-visit setup only |
| Toast | `ui/sonner.tsx` | Every level change says what happened and offers Undo |

## Words

Plain language. Say "what to learn first", not "prerequisite"; "step", not "edge"; "checked by a person", not "verified"; "not yet checked", not "draft". Sentences are short and specific. No invented numbers: every figure on the site is computed from the data.

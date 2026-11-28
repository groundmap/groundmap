# Architecture

Groundmap is a static site built from plain data files. There is no server-side database and no account system: the build turns YAML into pages, and everything personal happens in the visitor's browser.

```
 data/*.yaml ─────┐
 catalog/docs.yaml├─▶ scripts/build-graph.ts ─▶ src/generated/graph.json ─┐
 sources/*.yaml ──┘     validate, closure table,  src/generated/catalog.json├─▶ next build ─▶ static pages
                        learning order                                     │
 public/content/ ◀── scripts/ingest.ts (official sections, sanitized) ─────┘
```

## The data

| Folder | What it holds | Format |
|---|---|---|
| `data/` | The map: goals, shared skills, technologies and concepts, with their links | [SCHEMA.md](SCHEMA.md#nodes) |
| `catalog/` | The docs directory: every official doc set, mapped or not | [SCHEMA.md](SCHEMA.md#the-docs-directory) |
| `sources/` | One registry file per doc source: base URLs, license, reader permissions | [SCHEMA.md](SCHEMA.md#source-registry) |
| `public/content/` | Official doc sections for the reader, written by `npm run ingest` | generated JSON, committed |

## The build

`npm run graph` runs `scripts/build-graph.ts`, which:

1. loads every `data/*.yaml` file and validates it with `validate()` in [`src/lib/graph.ts`](../src/lib/graph.ts): ids, edge targets, evidence on every prerequisite, no `requires` loops
2. builds the **closure table** (every concept's transitive prerequisites) and a **topological order**, so any path is a lookup and a sort
3. marks concepts whose official section exists in `public/content/` as readable
4. validates `catalog/docs.yaml` and writes `src/generated/graph.json` and `src/generated/catalog.json`

`npm run dev` and `npm run build` run it first. Any validation error stops the build, so a broken map can't ship.

The same `graph.ts` runs in the build, the tests and the browser. Keeping it pure is what makes the three agree.

## The app

Next.js App Router with React, TypeScript and Tailwind CSS. Every route is generated at build time (`generateStaticParams`, `dynamicParams = false`), so each concept has its own indexable page.

| Route | Page |
|---|---|
| `/` | Home: search, how it works, coverage |
| `/docs` | The docs directory |
| `/explore` | Every concept in a table |
| `/map` | The whole map |
| `/goals`, `/goals/[goal]` | Goals, and the board for one goal |
| `/[tech]` | A technology: its learning order and topics |
| `/skills/[skill]` | A shared skill, across technologies |
| `/[tech]/[slug]` | A concept: its path, with a share image |
| `/read/[tech]/[slug]` | The reader: the official section beside what comes first |
| `/contribute` | How to help |

Routes live in two groups: `(site)` for pages with the full header and footer, and `(app)` for the full-height tools (concept, reader, map).

### In the browser

- **Paths:** `path()` takes a concept's ancestors, treats what you know (and everything that implies) as known, and sorts the rest by the learning order. It runs on every change, instantly.
- **Graph drawing:** React Flow, laid out by `layered()` in [`src/lib/layout.ts`](../src/lib/layout.ts): a deterministic layered layout, so the same map always looks the same.
- **Search:** cmdk with a ranking in [`src/lib/search.ts`](../src/lib/search.ts): names that start with what you type first, then a word in the name, then anywhere in the name, then aliases.
- **Your progress:** four levels per concept ("New to me", "Read it", "Can explain it", "Have used it"); "Can explain it" and above count as known. Stored in `localStorage`, never sent anywhere. Details in [PRIVACY.md](PRIVACY.md).
- **URL state:** the view (map or list) and a shared "known" set live in the query string, through nuqs.

### The reader

`npm run ingest` reads `sources/*.yaml`, and for each source whose `reader.mode` is `full`, fetches each concept's official page once, extracts its section, and sanitizes it with `sanitize-html` against an allowlist ([`src/lib/ingest.ts`](../src/lib/ingest.ts)). Each file records its URL, license, rights holder and sync date, and the reader shows that attribution with the text. Sources set to `excerpt` are never copied: the app shows a summary and a short quote, and links out.

## Quality gates

| Check | When | What it stops |
|---|---|---|
| `npm run check` | every pull request | schema errors, loops, missing evidence, type errors |
| `npm test` | every pull request | regressions in the graph, layout, learning model, search and ingest |
| `npm run build` | every pull request | pages that fail to render |
| `npm run check:evidence` | every pull request, and weekly | quotes and anchors that no longer exist on the official page; the weekly run opens an issue |
| CodeQL | every change, and weekly | security problems in the code and the workflows |
| DCO | every pull request | commits without a sign-off |
| OpenSSF Scorecard | weekly | supply-chain weaknesses |

`main` is protected: changes arrive by pull request, with the build and the sign-off check passing.

## Deploys

Hosted on Vercel, deployed by [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml). A push to `main` that touches the site deploys to production at [groundmap.vercel.app](https://groundmap.vercel.app). A pull request from this repository gets a preview, with its link posted as a comment. Vercel builds from source, and changes that can't affect the site (docs, templates, tests) don't deploy.

## Source map

```
src/lib/graph.ts      validate, build (closure table, order), path: shared by build, tests and app
src/lib/data.ts       typed access to the generated graph and catalog for pages
src/lib/learn.ts      the four levels, parsing stored progress, share links, text-fragment links
src/lib/known.ts      progress stores and React hooks over localStorage
src/lib/layout.ts     deterministic layered layout for the path and map views
src/lib/search.ts     search ranking
src/lib/ingest.ts     section extraction and sanitizing for the reader
src/components/path/  the concept page: path graph, panel, route
src/components/learn/ level picker, first-visit questions, goal board, progress
src/components/map/   the whole-map explorer
src/components/reader the reader view
src/components/ui/    shadcn/ui components on Base UI, styled by the design tokens
```

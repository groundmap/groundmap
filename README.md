# Groundmap

**Know the ground before you build on it.**

Groundmap is an open map of programming knowledge. Every concept, in every language, is linked to what you need to know first and to its official documentation.

Search a concept. Groundmap answers three questions:

1. **Where am I?** The concept you searched, placed inside the bigger map.
2. **What am I missing?** The prerequisites you haven't covered yet, in the order to learn them.
3. **Where is the real doc?** One click to the exact section of the official documentation.

> **Status: Phase 0 preview.** The graph covers 22 Go concepts and a first layer of universal skills. Every edge is still an AI draft (shown dashed) waiting for human review. [Help verify them](CONTRIBUTING.md#verify-an-edge).

## Why

Docs are written for looking things up, not for learning in order. A learner opens `useEffect` without knowing closures, reads the page three times, and still doesn't get it, because the gap sits one level below. AI chatbots answer fast but aren't grounded or stable, and role roadmaps stop before the concept level.

Groundmap is different in four ways:

- **Verified, not generated per search.** The graph is built ahead of time and reviewed in public. Every edge carries a quote from the official docs that supports it.
- **A layer on top of official docs.** Links, one-line summaries and short evidence quotes only. It never copies the docs.
- **Language-agnostic at the core.** Universal skills ("closures", "concurrency", "HTTP") join every language, so "I know this in Python" can map to "here is the same thing in Go".
- **Local-first.** What you know stays in your browser. No account, no tracking.

## Quick start

Requires Node.js 22.6 or newer.

```sh
git clone https://github.com/groundmap/groundmap.git
cd groundmap
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Validates the graph, then starts the app |
| `npm test` | Unit tests for the graph logic and layout |
| `npm run check` | Validates `data/` (schema, no cycles, evidence present) and type-checks |
| `npm run check:evidence` | Fetches every official doc page and confirms each anchor and quote still exists |
| `npm run ingest` | Pulls each concept's official section into the reader (`public/content/`), sanitized and attributed, for sources whose license allows it (`reader:` in `sources/*.yaml`) |
| `npm run build` | Production build: every page, including one per concept, is generated statically |

## How it works

```
data/*.yaml ──validate──▶ build (closure table, learning order) ──▶ static pages
     ▲                                                                 │
     └──────────── pull requests: fixes, new edges, reports ◀──────────┘
```

- **The graph is code.** It lives as YAML in [`data/`](data), one file per technology. A merged pull request is how an edge gets verified.
- **CI is the first reviewer.** Every pull request is checked: no `requires` cycles, no self-links, evidence on every prerequisite, and each quote must still appear on the live official page.
- **No database in v1.** At build time the ancestor closure table and learning order are precomputed, and every concept gets its own static, indexable page (`/go/channels`). Search and path finding run in the browser.

The model has four layers (goal → universal skill → concept → official doc) and six edge types (`requires`, `part_of`, `implements`, `equivalent`, `similar`, `replaces`). See [docs/SCHEMA.md](docs/SCHEMA.md).

## Project layout

```
data/            the graph (CC BY-SA 4.0): core.yaml (goals, skills), go.yaml
sources/         one registry file per doc source: URL, license, crawl schedule
src/lib/graph.ts      validation, closure table, path computation (shared by build, tests, app)
src/lib/layout.ts     deterministic layered layout for the path view
src/lib/terrain.ts    contour lines computed from prerequisite depth
src/app/              Next.js routes: landing, explore, contribute, /[tech]/[slug] concept pages
src/components/       path graph (React Flow), doc panel, ⌘K search (cmdk), brand, shadcn/ui
scripts/         build-graph.ts, check-evidence.ts
test/            node:test unit tests
```

## Roadmap

| Phase | Scope | Gate to move on |
|---|---|---|
| **0: Foundations** (now) | Schema, data-as-code, CI checks, path-view prototype on Go | The graph builds clean, and reviewing an edge is quick |
| 1: Backend | Universal skills layer; Node.js (MDN plus Node docs), Python, Go; goal-first journeys; public beta | Learners close gaps, and sampled edges are judged correct |
| 2: Breadth | Frontend, DevOps, mobile and ML goals; explore and map views; LLM extraction pipeline | Community fixes arrive faster than new errors |
| 3: Everything | Long-tail languages, versions everywhere, graph API | |

## Contributing

The most valuable contribution right now is **reviewing edges**. Each one takes about a minute. Start with [CONTRIBUTING.md](CONTRIBUTING.md), and please follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

- **Code:** [AGPL-3.0](LICENSE). Anyone who runs a modified version as a service must share its source.
- **Graph data** (`data/`): [CC BY-SA 4.0](data/LICENSE). Use it anywhere with attribution, and share improvements back under the same terms.
- **Official documentation** belongs to its owners. Groundmap links to it and quotes only short excerpts, with attribution. The license of each source is recorded in [`sources/`](sources). If you maintain a doc site and want changes or removal, [open an issue](https://github.com/groundmap/groundmap/issues/new?template=source-owner.yml) and we will act quickly.

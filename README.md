# Groundmap

**Official docs, and what to learn first.**

Groundmap is an open docs hub. It finds the official documentation for a technology, and for any concept on the map it shows what to learn first, in order, with every step quoting the official docs.

**Live:** [groundmap.vercel.app](https://groundmap.vercel.app)

- **Docs directory** ([/docs](https://groundmap.vercel.app/docs)): 45 official doc sets across 7 fields (languages, the web platform, runtimes and frameworks, databases, cloud and infrastructure, tools, data and AI). Each one links straight to its source.
- **Learning maps** (for example [/go/channels](https://groundmap.vercel.app/go/channels)): search a concept and see the concepts it builds on, the one to start with, and why each comes first, quoted from the docs.
- **The whole map** ([/map](https://groundmap.vercel.app/map)): every concept and how they connect.
- **Reader**: read a concept's official section in-app, with attribution, where the source's license allows it, then return to your path.
- **Your progress stays on your device**: mark what you know and the path updates. No account, no tracking.

> **Status: early preview.** Learning maps cover Go so far (22 concepts) on top of a first layer of shared skills. The other doc sets are listed in the directory but not mapped yet. Every prerequisite link is still a draft waiting for a person to check it. [Help check them](CONTRIBUTING.md#verify-an-edge).

## Why

Docs are written for looking things up, not for learning in order. A learner opens a page on channels without knowing goroutines, reads it three times, and still doesn't get it, because the gap sits one level below. Search results mix official docs with old blog posts, AI chatbots answer fast but aren't grounded or stable, and role roadmaps stop before the concept level.

Groundmap is different in four ways:

- **Checked, not generated per search.** The map is built ahead of time and reviewed in public. Every link carries a quote from the official docs that supports it.
- **A layer on top of official docs.** Links, one-line summaries and short quotes. Full sections appear in the reader only when the source's license allows it, with attribution.
- **Not tied to one language.** Shared skills ("closures", "concurrency", "HTTP") connect every technology, so "I know this in Python" can map to "here is the same thing in Go".
- **Local-first.** What you know stays in your browser.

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
| `npm start` | Serves the production build |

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
catalog/         docs.yaml: the official doc sets listed in the directory
sources/         one registry file per doc source: URL, license, crawl schedule
src/lib/graph.ts      validation, closure table, path computation (shared by build, tests, app)
src/lib/layout.ts     deterministic layered layout for the path view
src/lib/terrain.ts    contour lines computed from prerequisite depth
src/app/              Next.js routes: landing, /docs, /map, /explore, /goals, /contribute,
                      /[tech], /skills/[skill], /[tech]/[slug] concept pages, /read reader
src/components/       path graph (React Flow), concept panel, reader, map, ⌘K search (cmdk), brand, shadcn/ui
docs/            SCHEMA.md (the data model), DESIGN.md (the design system)
scripts/         build-graph.ts, check-evidence.ts, ingest.ts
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

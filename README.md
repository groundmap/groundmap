<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/mark-dark.svg">
  <img alt="" src="docs/images/mark-light.svg" width="64" height="48">
</picture>

# Groundmap

**Official docs, and what to learn first.**

An open docs hub. Find the official documentation for any technology, and for any concept on the map, see what to learn before it, in order, with every step quoting the official docs.

[**Open Groundmap**](https://groundmap.vercel.app) · [Docs directory](https://groundmap.vercel.app/docs) · [An example map](https://groundmap.vercel.app/go/channels) · [Contribute](CONTRIBUTING.md)

[![CI](https://github.com/groundmap/groundmap/actions/workflows/ci.yml/badge.svg)](https://github.com/groundmap/groundmap/actions/workflows/ci.yml)
[![Deploy](https://github.com/groundmap/groundmap/actions/workflows/deploy.yml/badge.svg)](https://github.com/groundmap/groundmap/actions/workflows/deploy.yml)
[![Code: AGPL-3.0](https://img.shields.io/badge/code-AGPL--3.0-211a14)](LICENSE)
[![Data: CC BY-SA 4.0](https://img.shields.io/badge/data-CC%20BY--SA%204.0-b5532f)](data/LICENSE)
[![DCO](https://img.shields.io/badge/commits-signed%20off%20(DCO)-211a14)](CONTRIBUTING.md#sign-your-commits-dco)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/groundmap/groundmap/badge)](https://scorecard.dev/viewer/?uri=github.com/groundmap/groundmap)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.png">
  <img alt="The Groundmap home page: a search box asking what you are stuck on, with suggested concepts and doc sets" src="docs/images/home-light.png">
</picture>

## What it does

**Find the real docs.** The [docs directory](https://groundmap.vercel.app/docs) lists 45 official doc sets across 7 fields: languages, the web platform, runtimes and frameworks, databases, cloud and infrastructure, tools, and data and AI. Every entry links straight to its source. No blog posts, no mirrors.

**See what to learn first.** Search a concept and Groundmap shows the concepts it builds on, which one to start with, and why each comes first, quoted from the official docs. Mark what you already know and the path updates.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/concept-dark.png">
  <img alt="The Channels concept page: a path from Functions to Closures to Goroutines to Channels, with the first step highlighted and a panel quoting the official Go docs" src="docs/images/concept-light.png">
</picture>

**See the whole map.** [Every concept and how they connect](https://groundmap.vercel.app/map), in the order to learn them, from the first building blocks up to a goal like backend development.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/map-dark.png">
  <img alt="The whole map: Go concepts in five stages, linked to shared skills and the backend development goal" src="docs/images/map-light.png">
</picture>

**Read without losing your place.** Where a source's license allows it, a concept's official section opens in the reader, with attribution, next to what comes first. Then it takes you back to your path.

**Private by default.** What you know stays in your browser. No account, no tracking.

## Status

Groundmap is an early preview, and honest about it:

| | Today |
|---|---|
| Official doc sets in the directory | 45, in 7 fields |
| Technologies with a learning map | Go: 22 concepts, 9 shared skills, 1 goal |
| Prerequisite links | 24, each with an official-docs quote |
| Links checked by a person | 0 of 24 so far. [Help check them](CONTRIBUTING.md#verify-an-edge) |

The other doc sets are listed but not mapped yet. Mapping the next technology is where the most help is needed.

## Why

Docs are written for looking things up, not for learning in order. A learner opens the page on channels without knowing goroutines, reads it three times, and still doesn't get it, because the gap is one level below. Search mixes official docs with old blog posts, chatbots answer fast but aren't grounded or stable, and role roadmaps stop before the concept level.

Groundmap is different in four ways:

- **Checked, not generated per search.** The map is built ahead of time and reviewed in public. Every link carries a quote from the official docs that supports it, and CI confirms the quote still exists on the live page.
- **A layer on top of official docs.** Links, one-line summaries and short quotes. Full sections appear in the reader only when the license allows it, with attribution.
- **Not tied to one language.** Shared skills such as closures, concurrency and HTTP connect every technology, so "I know this in Python" can map to "here is the same thing in Go".
- **Open data.** The whole map is plain YAML in this repository, licensed CC BY-SA 4.0.

## Contributing

Groundmap is only as good as its links: **one wrong prerequisite costs more than ten missing ones.** Most contributions are small, careful edits to YAML.

| You have | Do this |
|---|---|
| A minute | [Check a prerequisite link](CONTRIBUTING.md#verify-an-edge) against the official docs |
| A technology you know well | [Map it](CONTRIBUTING.md#add-a-new-doc-source-or-language): its concepts, what each needs first, and the quotes that say so |
| An official doc set that's missing | [Add it to the directory](CONTRIBUTING.md#add-an-official-doc-set-to-the-directory) (one entry in `catalog/docs.yaml`) |
| Something wrong on a page | Use **Improve this page** on the site, or [open an issue](https://github.com/groundmap/groundmap/issues/new/choose) |
| A question or idea | [Start a discussion](https://github.com/groundmap/groundmap/discussions) |

Start with [CONTRIBUTING.md](CONTRIBUTING.md). How decisions are made is in [GOVERNANCE.md](GOVERNANCE.md). Issues labelled [good first issue](https://github.com/groundmap/groundmap/labels/good%20first%20issue) are a good way in. Everyone follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Run it locally

Requires Node.js 22.6 or newer. Or skip the setup and open it in a ready-made environment:

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/groundmap/groundmap?quickstart=1)

```sh
git clone https://github.com/groundmap/groundmap.git
cd groundmap
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Validates the graph, then starts the app |
| `npm test` | Unit tests for the graph, layout, learning model, search and ingest |
| `npm run check` | Validates `data/` and `catalog/` (schema, no cycles, evidence present) and type-checks |
| `npm run check:evidence` | Fetches every official doc page and confirms each anchor and quote still exists |
| `npm run ingest` | Pulls each concept's official section into the reader, sanitized and attributed, for sources whose license allows it |
| `npm run build` | Production build: every page, including one per concept, is generated statically |
| `npm start` | Serves the production build |

## How it works

```
data/*.yaml, catalog/docs.yaml ──validate──▶ build (closure table, learning order) ──▶ static pages
              ▲                                                                           │
              └────────────────── pull requests: fixes, new links, reports ◀──────────────┘
```

- **The graph is code.** It lives as YAML in [`data/`](data), one file per technology. A merged pull request is how a link gets checked.
- **CI is the first reviewer.** Every pull request is checked: no `requires` loops, no self-links, evidence on every prerequisite, and each quote must still appear on the live official page. That evidence check also runs weekly, and opens an issue when official docs move.
- **Security is checked continuously.** CodeQL scans every change, OpenSSF Scorecard rates the supply chain, secret scanning blocks pushed credentials, and Dependabot keeps dependencies current.
- **No database.** At build time the ancestor closure table and learning order are precomputed, and every concept gets its own static, indexable page such as `/go/channels`. Search and path finding run in the browser.
- **Deploys from GitHub.** Every push to `main` deploys to production, and every pull request gets a preview.

The model has four layers (goal, shared skill, concept, official doc) and six link types (`requires`, `part_of`, `implements`, `equivalent`, `similar`, `replaces`). See [docs/SCHEMA.md](docs/SCHEMA.md). The design system is in [docs/DESIGN.md](docs/DESIGN.md).

<details>
<summary><b>Project layout</b></summary>

```
data/            the graph (CC BY-SA 4.0): core.yaml (goals, skills), go.yaml
catalog/         docs.yaml: the official doc sets in the directory
sources/         one registry file per doc source: URL, license, reader permissions
src/lib/         graph.ts (validation, closure table, paths), layout.ts, learn.ts, search.ts, ingest.ts
src/app/         Next.js routes: /, /docs, /map, /explore, /goals, /contribute,
                 /[tech], /skills/[skill], /[tech]/[slug] concept pages, /read reader
src/components/  path graph (React Flow), concept panel, reader, map, search (cmdk), brand, shadcn/ui
scripts/         build-graph.ts, check-evidence.ts, ingest.ts
test/            node:test unit tests
docs/            SCHEMA.md, DESIGN.md, images
```

Built with Next.js, React, TypeScript, Tailwind CSS, shadcn/ui on Base UI, React Flow and cmdk.

</details>

## Roadmap

| Phase | Scope | Gate to move on |
|---|---|---|
| **0: Foundations** (now) | Data as code, CI checks, docs directory, Go learning map, reader | The graph builds clean, and checking a link takes a minute |
| 1: Backend | Node.js, Python and more Go; people check the first links; goal-first journeys | Learners close gaps, and sampled links are judged correct |
| 2: Breadth | Frontend, DevOps, mobile and ML goals; a pipeline that drafts maps from official docs for review | Community fixes arrive faster than new errors |
| 3: Everything | Long-tail languages, versions everywhere, a public graph API | |

Changes are recorded in [CHANGELOG.md](CHANGELOG.md).

## License

- **Code:** [AGPL-3.0](LICENSE). Anyone who runs a modified version as a service must share its source.
- **Graph data** (`data/`): [CC BY-SA 4.0](data/LICENSE). Use it anywhere with attribution, and share improvements under the same terms.
- **Citing Groundmap:** use the "Cite this repository" button, from [CITATION.cff](CITATION.cff).
- **Official documentation** belongs to its owners. Groundmap links to it and quotes short excerpts, with attribution; the license of each source is recorded in [`sources/`](sources). If you maintain a doc site and want changes or removal, [open a request](https://github.com/groundmap/groundmap/issues/new?template=source-owner.yml) and we will act quickly.

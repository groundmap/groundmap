<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/mark-dark.svg">
  <img alt="" src="docs/images/mark-light.svg" width="64" height="48">
</picture>

# Groundmap

**Official docs, and what to learn first.**

Groundmap is an open docs hub. It finds the official documentation for a technology, and for any concept on the map it shows what to learn before it, in order, with every step quoting the official docs.

**[Open Groundmap](https://groundmap.vercel.app)** &nbsp;&nbsp; [Docs directory](https://groundmap.vercel.app/docs) &nbsp;&nbsp; [An example map](https://groundmap.vercel.app/go/channels) &nbsp;&nbsp; [Contribute](CONTRIBUTING.md) &nbsp;&nbsp; [Documentation](docs/README.md)

[![CI](https://github.com/groundmap/groundmap/actions/workflows/ci.yml/badge.svg)](https://github.com/groundmap/groundmap/actions/workflows/ci.yml)
[![CodeQL](https://github.com/groundmap/groundmap/actions/workflows/codeql.yml/badge.svg)](https://github.com/groundmap/groundmap/actions/workflows/codeql.yml)
[![Deploy](https://github.com/groundmap/groundmap/actions/workflows/deploy.yml/badge.svg)](https://github.com/groundmap/groundmap/actions/workflows/deploy.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/groundmap/groundmap/badge)](https://scorecard.dev/viewer/?uri=github.com/groundmap/groundmap)
<br>
[![Code: AGPL-3.0](https://img.shields.io/badge/code-AGPL--3.0-211a14)](LICENSE)
[![Data: CC BY-SA 4.0](https://img.shields.io/badge/data-CC%20BY--SA%204.0-b5532f)](data/LICENSE)
[![Commits: DCO](https://img.shields.io/badge/commits-DCO%20signed%20off-211a14)](CONTRIBUTING.md#sign-your-commits-dco)
[![Open in GitHub Codespaces](https://img.shields.io/badge/open%20in-Codespaces-211a14?logo=github)](https://codespaces.new/groundmap/groundmap?quickstart=1)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.png">
  <img alt="The Groundmap home page: a search box asking what you are stuck on, with suggested concepts and doc sets" src="docs/images/home-light.png">
</picture>

## Why Groundmap

Docs are written for looking things up, not for learning in order. You open the page on channels without knowing goroutines, read it three times, and still don't get it, because the gap is one level below. Search mixes official docs with old blog posts, chatbots answer fast but aren't grounded or stable, and roadmaps stop before the concept level.

Groundmap answers two questions, and cites the official docs for both:

1. **Where are the real docs?** One directory of official documentation, every entry linked to its source.
2. **What do I need to learn first?** For a concept on the map: the concepts it builds on, which one to start with, and why each comes first, quoted from the docs.

## Features

<table>
  <tr>
    <td width="50%" valign="top">
      <b>A learning path for every concept</b><br>
      What it builds on, in order, with the first step marked. Each step quotes the official docs and says why it comes first.
      <br><br>
      <picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/concept-dark.png">
  <img alt="The Channels concept page: a path from Functions to Closures to Goroutines to Channels, with a panel quoting the official Go docs" src="docs/images/concept-light.png">
</picture>
    </td>
    <td width="50%" valign="top">
      <b>The whole map</b><br>
      Every concept, shared skill and goal, and how they connect, from the first building blocks to a goal like backend development.
      <br><br>
      <picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/map-dark.png">
  <img alt="The whole map: Go concepts in five stages, linked to shared skills and the backend development goal" src="docs/images/map-light.png">
</picture>
    </td>
  </tr>
</table>

- **Docs directory:** 45 official doc sets across 7 fields: languages, the web platform, runtimes and frameworks, databases, cloud and infrastructure, tools, and data and AI. No blog posts, no mirrors.
- **Your progress:** mark how well you know each concept, from "New to me" to "Have used it", and every path updates. Nothing leaves your browser. [What is stored, and where](docs/PRIVACY.md).
- **Reader:** where a source's license allows it, a concept's official section opens in-app with attribution, next to what comes first, and takes you back to your path.
- **Search anywhere:** press <kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>/</kbd> to find a concept, a skill or a doc set.
- **Share where you stand:** the Share button copies a link that carries what you already know, so a teammate sees the same path.
- **Open, checked data:** the map is plain YAML in this repository. CI rejects loops and links without evidence, and every week it confirms each quote still exists on the official page.

## Status

Groundmap is an early preview, and honest about it.

| | Today |
|---|---|
| Official doc sets in the directory | 45, in 7 fields |
| Technologies with a learning map | Go: 22 concepts, 9 shared skills, 1 goal |
| Prerequisite links | 24, each quoting the official docs |
| Links checked by a person | 0 of 24. [Help check them](CONTRIBUTING.md#verify-an-edge) |

The other doc sets are listed but not mapped yet. What comes next is in the [roadmap](docs/ROADMAP.md).

## Quick start

Open it in [GitHub Codespaces](https://codespaces.new/groundmap/groundmap?quickstart=1) with everything installed, or run it locally with Node.js 22.6 or newer:

```sh
git clone https://github.com/groundmap/groundmap.git
cd groundmap
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
|---|---|
| `npm run dev` | Builds the graph, then starts the app |
| `npm run check` | Validates `data/` and `catalog/`, then type-checks |
| `npm test` | Runs the unit tests |
| `npm run check:evidence` | Confirms every quote and anchor still exists on the official page |
| `npm run ingest` | Pulls official sections into the reader, for sources that allow it |
| `npm run build` | Builds every page statically |

## How it works

```
data/*.yaml       the map: concepts and what each needs first      ┐
catalog/docs.yaml the directory: official doc sets                 ├─▶ validate ─▶ build ─▶ static pages
sources/*.yaml    each source's license and reader permissions     ┘
```

- **The map is code.** One YAML file per technology. A merged pull request is how a link changes or gets checked.
- **The build does the work.** It validates the map, precomputes each concept's prerequisites and a learning order, and renders a static page for every concept. Search and paths run in your browser.
- **Nothing to log into.** No accounts and no database. Progress lives in your browser's storage.

The full picture is in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), and the data format in [docs/SCHEMA.md](docs/SCHEMA.md).

## Contributing

Groundmap is only as good as its links: **one wrong prerequisite costs more than ten missing ones.** Most contributions are small, careful YAML edits.

| You have | Do this |
|---|---|
| A minute | [Check a prerequisite link](CONTRIBUTING.md#verify-an-edge) against the official docs |
| A technology you know well | [Map it](docs/MAPPING.md): its concepts, what each needs first, and the quotes that say so |
| An official doc set that's missing | [Add it to the directory](CONTRIBUTING.md#add-an-official-doc-set-to-the-directory): one line in `catalog/docs.yaml` |
| Something wrong on a page | Use **Improve this page** on the site, or [open an issue](https://github.com/groundmap/groundmap/issues/new/choose) |
| A question or an idea | [Start a discussion](https://github.com/groundmap/groundmap/discussions) |

New here? Pick a [good first issue](https://github.com/groundmap/groundmap/labels/good%20first%20issue). Everyone follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Documentation

| Guide | For |
|---|---|
| [Contributing](CONTRIBUTING.md) | Checking links, adding doc sets, code changes, signing off commits |
| [Mapping a technology](docs/MAPPING.md) | Adding a new language or framework, step by step |
| [Data schema](docs/SCHEMA.md) | Every field in `data/`, `catalog/` and `sources/`, and the rules CI enforces |
| [Architecture](docs/ARCHITECTURE.md) | How the build, the app, the reader and the deploys fit together |
| [Design system](docs/DESIGN.md) | Tokens, type, components and their states |
| [Privacy](docs/PRIVACY.md) | What the site stores, where, and what it never collects |
| [FAQ](docs/FAQ.md) | Common questions about scope, accuracy and licensing |
| [Roadmap](docs/ROADMAP.md) | What comes next, and what has to be true first |
| [Governance](GOVERNANCE.md) | Who decides what |
| [Security](SECURITY.md) | How to report a vulnerability privately |
| [Support](SUPPORT.md) | Where to ask for help |
| [Changelog](CHANGELOG.md) | What changed in each release |

## License

- **Code:** [AGPL-3.0](LICENSE). Anyone who runs a modified version as a service must share its source.
- **Map data** (`data/`): [CC BY-SA 4.0](data/LICENSE). Use it anywhere with attribution, and share improvements under the same terms.
- **Official documentation** belongs to its owners. Groundmap links to it and quotes short excerpts with attribution, and records each source's license in [`sources/`](sources). If you maintain a doc site and want a change or removal, [open a request](https://github.com/groundmap/groundmap/issues/new?template=source-owner.yml) and we will act quickly.
- **Citing Groundmap:** use **Cite this repository** on GitHub, from [CITATION.cff](CITATION.cff).

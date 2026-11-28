# Data schema

Groundmap's data is three kinds of YAML file: the map (`data/`), the docs directory (`catalog/`) and the source registry (`sources/`).

The graph lives in `data/*.yaml`. Each file is a YAML list of **nodes**, and each node carries its outgoing **edges**. The validator in [`src/lib/graph.ts`](../src/lib/graph.ts) is the source of truth for these rules, and CI runs it on every pull request.

## Nodes

```yaml
- id: go/goroutines           # required. lowercase kebab-case, namespaced with "/"
  type: concept               # required. goal | skill | technology | concept
  name: Goroutines            # required. display name
  summary: Lightweight ...    # required. one line in your own words, 200 characters at most
  doc: https://go.dev/doc/effective_go#goroutines   # required for concepts: the official doc section
  versions: ">=1.0"           # optional. the version range this node holds for
  aliases: [threads]          # optional. extra search terms
  edges: [...]                # optional. see below
```

| Type | Example | Role |
|---|---|---|
| `goal` | `goal/backend` | Entry point for goal-first journeys |
| `skill` | `skill/concurrency` | Universal skill: the language-agnostic core that joins every stack |
| `technology` | `tech/go` | Groups concepts and carries versions |
| `concept` | `go/goroutines` | The unit people search for and learn. Always linked to an official doc |

Id prefixes: `goal/`, `skill/`, `tech/`, and the technology name for concepts (`go/`, `python/`, `node/`).

## Edges

An edge is written on its **from** node:

```yaml
  edges:
    - type: requires          # required
      target: go/closures     # required. an existing node id
      status: draft           # draft (default) | verified
      source: llm             # llm (default) | human | structure (from doc links or sidebar order)
      why: "Goroutines are often started from a function literal that captures variables."  # optional: how the target uses it, 10 to 200 characters
      reviewer: octocat       # verified edges only: the GitHub handle of the person who checked it
      evidence:               # required for `requires`
        url: https://go.dev/doc/effective_go#goroutines
        quote: "In Go, function literals are closures: ..."   # verbatim, 10 to 300 characters
```

| Type | Read it as | Example |
|---|---|---|
| `requires` | Learn *target* before this | `go/goroutines` requires `go/closures` |
| `part_of` | This belongs inside *target* | `go/goroutines` part_of `tech/go` |
| `implements` | This is a language's form of the universal skill *target* | `go/goroutines` implements `skill/concurrency` |
| `equivalent` | The same idea in another stack | Vue `watchEffect` ↔ React `useEffect` |
| `similar` | Related, often confused | `go/mutex` similar `go/channels` |
| `replaces` | This newer API takes over from *target* | `useEffect` replaces `componentDidMount` |

## Rules CI enforces

- Ids are unique and well-formed. Every edge target exists, and no node points to itself.
- `requires` joins concepts only, and **never forms a cycle**, so a learning order always exists. Other edge types may loop.
- Every `requires` edge has evidence: an https URL and a short verbatim quote. An optional `why` (one sentence, 10 to 200 characters, `requires` edges only) says how the concept uses its prerequisite; learners see it on the Route, and reviewers verify it with the edge.
- `implements` always points to a `skill`.
- `reviewer` is a GitHub handle, and only a `verified` edge may name one.
- Every concept has an https `doc` link. Summaries stay at 200 characters or fewer.
- `npm run check:evidence` also fetches each official page and confirms that every `#anchor` and every quote still exists. It runs on pull requests and weekly, so the graph notices when the docs change.

## What the build produces

`npm run graph` writes `src/generated/graph.json`:

- `nodes` and `edges` (with defaults filled in)
- `ancestors`: the closure table, mapping each id to all of its transitive `requires` prerequisites
- `order`: a topological learning order (prerequisites first)

A path is then cheap: take the target's ancestors, treat everything the learner knows (and everything that implies) as known, and sort the rest by `order`.


## The docs directory

`catalog/docs.yaml` is a list of official doc sets, one line each:

```yaml
- { id: go, name: Go, category: Languages, url: "https://go.dev/doc/" }
```

| Field | Rule |
|---|---|
| `id` | Required, unique, a lowercase slug such as `spring-boot`. When `tech/<id>` exists in `data/`, the directory shows the doc set as mapped |
| `name` | Display name |
| `category` | Required. Use one of the existing fields: Languages, Web platform, Runtimes and frameworks, Databases, Cloud and infrastructure, Tools and workflow, Data and AI. A new field needs a discussion first |
| `url` | The official documentation's https URL, published by the project or its maintainers |

## Source registry

`sources/<id>.yaml` records where a technology's docs live and what Groundmap may do with them.

| Field | Meaning |
|---|---|
| `id`, `name`, `owner` | The source and who publishes it |
| `base_urls` | The official URLs that `doc` and `evidence.url` should point into |
| `license.text`, `license.url` | The license, as the site states it, and where |
| `versions` | The version range the source covers |
| `crawl` | `respect_robots_txt`, a `schedule`, and the `changelog` to watch |
| `reader.mode` | `full`: sections may be shown in the reader with attribution. `excerpt`: summary and short quote only, link out |
| `reader.attribution` | For `full`: one entry per host, with its `license` and rights `holder`, shown beside every section |

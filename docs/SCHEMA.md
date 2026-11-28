# Graph schema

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
- Every concept has an https `doc` link. Summaries stay at 200 characters or fewer.
- `npm run check:evidence` also fetches each official page and confirms that every `#anchor` and every quote still exists. It runs on pull requests and weekly, so the graph notices when the docs change.

## What the build produces

`npm run graph` writes `src/generated/graph.json`:

- `nodes` and `edges` (with defaults filled in)
- `ancestors`: the closure table, mapping each id to all of its transitive `requires` prerequisites
- `order`: a topological learning order (prerequisites first)

A path is then cheap: take the target's ancestors, treat everything the learner knows (and everything that implies) as known, and sort the rest by `order`.

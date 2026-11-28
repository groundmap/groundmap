# Contributing to Groundmap

Thank you for helping. Groundmap is only as good as its edges: **one wrong prerequisite costs more than ten missing ones.** So most contributions are small, careful edits to the YAML files in [`data/`](data).

All contributors follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Verify an edge

This is the most useful thing you can do. It takes about a minute.

1. Run `npm run dev` and open a concept, or read [`data/go.yaml`](data/go.yaml) directly.
2. Pick an edge marked `status: draft`. In the app, these are the dashed lines marked "Not yet checked".
3. Open its `evidence.url` and read the quote in context.
4. Ask yourself one question: **"Does a learner really need A before B?"**
   - If yes, change `status: draft` to `status: verified` and add `reviewer: <your GitHub handle>`. Make sure the `why` line (one sentence, 10 to 200 characters) says plainly why A comes first.
   - If no, delete the edge, or move it to `similar` if the two are related but not dependent.
   - If the quote doesn't support the edge, find a better quote on the official docs, or flag it in your pull request.
5. Open a pull request. One concept per pull request is ideal.

## Add a missing prerequisite or concept

Add a node or an edge to the relevant file in `data/`. The rules (CI enforces all of them):

- Every concept links its **official** doc section (`doc:`), with the most specific `#anchor` available.
- Every `requires` edge has `evidence` with a URL on the official docs and a **short, verbatim** quote (10 to 300 characters) that supports it.
- `requires` edges must never form a loop, and a node can't point to itself.
- Summaries are one line (200 characters at most), in your own words. Never paste paragraphs from the docs.
- Use `status: draft` for anything you haven't checked against the docs yourself. Mark `source: human` if you wrote the edge yourself, or `source: llm` if a model suggested it.

Before you push, run:

```sh
npm run check            # schema, cycles, evidence present, types
npm test
npm run check:evidence   # every quote and anchor exists on the live page
```

The full schema is in [docs/SCHEMA.md](docs/SCHEMA.md).

## Add an official doc set to the directory

The [docs directory](https://groundmap.vercel.app/docs) is `catalog/docs.yaml`. Each entry is one line with four fields:

```yaml
- { id: elixir, name: Elixir, category: Languages, url: "https://hexdocs.pm/elixir/" }
```

- `url` must be the **official** documentation, published by the project or its maintainers. No tutorials, blogs or mirrors.
- `category` must be one of the existing fields. If none fits, say so in the pull request.
- Keep `id` short, lowercase and stable. It becomes part of links.

`npm run check` validates the file.

## Add a new doc source or language

Mapping a technology has its own step-by-step guide: [docs/MAPPING.md](docs/MAPPING.md). In short: register the source and its license in [`sources/`](sources), add a `tech/<name>` node and a `data/<name>.yaml` file, then add concepts and the links between them, each with evidence.

Please open an issue first ("Add a doc source"), so we can agree on scope before you invest time.

## Code changes

- The core logic lives in `src/lib/graph.ts` and is shared by the build, the tests and the browser. Keep it pure and tested.
- The app is Next.js (App Router) with React, Tailwind CSS v4, shadcn/ui on Base UI, React Flow for the graph and cmdk for search. Pages are static; keep client JavaScript to the interactive parts. Performance is part of the product.
- Colours and fonts come from the tokens in `src/app/globals.css` (light and dark). Never a literal colour in a component. What each token means, the type scale and the component states are in [docs/DESIGN.md](docs/DESIGN.md).
- New non-trivial logic needs a test in `test/`.
- Accessibility is not optional. Everything must work by keyboard, and state must never be shown by colour alone.

## Your pull request

1. Fork the repository, or open it in [Codespaces](https://codespaces.new/groundmap/groundmap?quickstart=1), and work on a branch.
2. Keep one change per pull request: one concept's links, one doc set, one fix.
3. Run `npm run check` and `npm test` before you push.
4. Open the pull request and fill in the template.

These run on every pull request:

| Check | What it needs |
|---|---|
| Graph checks, tests, build | `npm run check`, `npm test` and `npm run build` pass |
| Evidence | every quote and anchor still exists on the official page |
| Commits are signed off | each commit has a `Signed-off-by` line (below) |
| CodeQL | no new security findings |
| Labels | added automatically from the files you changed |

A pull request from a branch in this repository also gets a preview deploy, with its link posted as a comment. Pull requests from forks don't, because they can't read the deploy secrets. A maintainer can deploy one after review.

## Sign your commits (DCO)

We use the [Developer Certificate of Origin](https://developercertificate.org/) instead of a CLA. Add a sign-off to every commit:

```sh
git commit -s -m "Verify go/channels requires go/goroutines"
```

By signing off, you certify that you wrote the change, or otherwise have the right to submit it, under the project's licenses: AGPL-3.0 for code and CC BY-SA 4.0 for data.

## Reporting problems

- Wrong or missing prerequisite: use **Improve this page** in the app, or the issue templates.
- A bug in the app: the bug report template.
- Questions and ideas: [Discussions](https://github.com/groundmap/groundmap/discussions).
- Security problems: privately, as described in [SECURITY.md](SECURITY.md).
- A doc site owner who wants changes or removal: use the "Doc source owner request" template. We prioritize these.

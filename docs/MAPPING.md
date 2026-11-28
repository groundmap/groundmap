# Mapping a technology

This guide takes a technology from "listed in the directory" to "has a learning map". Go is mapped already; use [`data/go.yaml`](../data/go.yaml) as the worked example throughout.

**Before you start,** open an issue with the "Add a doc source" template, or comment on an existing one such as [Map Python](https://github.com/groundmap/groundmap/issues/8). Agree on the first set of concepts before writing them.

## 1. Register the source

Create `sources/<id>.yaml`, where `<id>` matches the technology's entry in `catalog/docs.yaml`:

```yaml
id: python
name: The Python documentation
owner: Python Software Foundation
base_urls:
  - https://docs.python.org/3/
license:
  text: "<what the site's footer or copyright page says>"
  url: <the copyright or license page>
versions: ">=3.10"
reader:
  mode: excerpt        # full only if the license allows republishing sections, with attribution
```

Read the license on the site itself. If you are unsure whether it allows full sections, use `excerpt`: Groundmap then shows only a summary and a short quote, and links out. The fields are in [SCHEMA.md](SCHEMA.md#source-registry).

## 2. Add the technology

In `data/core.yaml`, add a technology node:

```yaml
- id: tech/python
  type: technology
  name: Python
  summary: <one line in your own words>
  doc: https://docs.python.org/3/
  versions: ">=3.10"
```

## 3. Choose the first concepts

Create `data/python.yaml`. Start with 10 to 20 concepts that a learner meets early and that depend on each other. Good first sets follow the official tutorial's order.

```yaml
- id: python/functions
  type: concept
  name: Functions
  summary: Named, reusable blocks of code that take arguments and return a value.
  doc: https://docs.python.org/3/tutorial/controlflow.html#defining-functions
  edges:
    - type: part_of
      target: tech/python
    - type: implements
      target: skill/functions
```

- `doc` is the most specific official section, with its `#anchor`.
- `summary` is yours: one line, 200 characters at most, never pasted from the docs.
- Link each concept to its technology with `part_of`, and to a shared skill with `implements` when one fits. The skills live in `data/core.yaml`; add a new one only if none fits.

## 4. Add what each concept needs first

A `requires` link says "learn the target before this". Add one only when the official docs support it, and quote them:

```yaml
    - type: requires
      target: python/functions
      status: draft
      source: human
      why: "Decorators are functions that take a function and return a new one."
      evidence:
        url: https://docs.python.org/3/glossary.html#term-decorator
        quote: "A function returning another function, usually applied as a function transformation"
```

Ask of every link: **does a learner really need the target before this?** If the honest answer is "it helps", it's `similar`, not `requires`. Fewer, sound links beat many weak ones.

- `quote` is verbatim from the page at `url`, 10 to 300 characters.
- `why` is one sentence, in your words, on how this concept uses its prerequisite.
- Everything starts as `status: draft`. A link becomes `verified` only when someone else checks it.

## 5. Check it

```sh
npm run check            # schema, loops, evidence present
npm run check:evidence   # every quote and anchor exists on the live page
npm run dev              # open /python and a concept page
```

Look at the technology page and a few concept pages. If a path feels wrong to a learner, the links are wrong, whatever the quotes say.

## 6. Open the pull request

One technology per pull request. In the description, list the concepts and say how you chose them. Sign off your commits (`git commit -s`). Reviewers will check a sample of links against the docs, and you'll get a preview link to share.

## 7. Optional: the reader

If the source's license allows full sections, set `reader.mode: full` with an `attribution` entry per host, then run `npm run ingest` and commit the files it writes to `public/content/`. Check a few in the reader to make sure the extracted section is the right one.

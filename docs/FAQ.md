# FAQ

## What is Groundmap for?

Two things: finding the official documentation for a technology, and, for a concept on the map, seeing what to learn before it, in order, with each step quoting the official docs.

## Why only official docs?

Because they are maintained by the people who build the technology, they are versioned, and they stay. Tutorials and posts go out of date, and search can't tell you which ones have.

## Why is only Go mapped?

Mapping is careful work: every link needs a quote from the docs that supports it. Go came first because its docs are clear and openly licensed. The other 44 doc sets are in the directory now, and Python and Node.js are next. You can help: [Mapping a technology](MAPPING.md).

## How do I know a prerequisite is right?

Each one quotes the official docs, and you can open the quote in context with one click. Links start as drafts and say so on the page ("Not yet checked"). One becomes verified when a person has read its evidence and the change is merged; their GitHub handle is recorded on it. Today, none of the 24 links has been verified yet. That is the most useful contribution: [Check a link](../CONTRIBUTING.md#verify-an-edge).

## Was this written by AI?

Some draft links were suggested by a model, and they're marked `source: llm` in the data. None of that counts until a person checks it against the docs. Summaries are written in our own words, and quotes are verbatim from the official pages.

## Why not just ask a chatbot?

A chatbot answers differently each time and can't show its source. Groundmap's map is fixed, public, versioned in git and tied to quotes you can check, so two people get the same answer and can argue with the same evidence.

## Does Groundmap copy the docs?

Mostly no. It stores links, one-line summaries in its own words, and short quotes. Where a source's license allows republishing (Go's docs are CC BY 4.0), the reader shows the official section with attribution. Each source's license is recorded in `sources/`. A doc site owner can ask for changes or removal at any time: [open a request](https://github.com/groundmap/groundmap/issues/new?template=source-owner.yml).

## Does it track me?

No. There are no accounts, analytics or cookies, and your progress stays in your browser. [Privacy](PRIVACY.md).

## Can I use the data?

Yes. The map in `data/` is CC BY-SA 4.0: use it anywhere with attribution, and share improvements under the same terms. The code is AGPL-3.0.

## Can I run my own copy?

Yes, under the AGPL-3.0: if you run a modified version as a service, share its source. The [quick start](../README.md#quick-start) gets it running locally.

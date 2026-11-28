# Changelog

Notable changes to Groundmap. Dates are in UTC.

## Unreleased

- **Documentation:** a documentation index, an architecture guide, a step-by-step guide to mapping a technology, a privacy page, an FAQ and a roadmap. The schema now covers the docs directory, the source registry and the `reviewer` field.
- **Repository:** CodeQL and OpenSSF Scorecard; secret scanning with push protection; a sign-off check and automatic labels on pull requests; an issue when the weekly evidence check finds moved docs; Codespaces; a protected `main`.
- **Deploys:** Vercel builds from source, and changes that can't affect the site don't deploy.

## 0.1.0 (2026-11-28)

The first public preview.

- **Docs directory:** 45 official doc sets across 7 fields, each linked to its source, searchable from anywhere with Ctrl K or /.
- **Learning maps:** 22 Go concepts with 24 prerequisite links, each quoting the official Go docs. Every concept page shows what to learn first, in order, and where to start.
- **Your progress:** mark how well you know each concept; the path updates, and nothing leaves your browser. Share a link that shows where you stand.
- **The whole map:** every concept, skill and goal, and how they connect.
- **Reader:** official Go documentation sections in-app, sanitized and attributed under their licenses, with what comes first beside them.
- **Goals and skills:** a backend development goal built from 9 shared skills.
- **Open data and checks:** the graph is YAML in `data/`; CI checks the schema, loops and evidence, and weekly confirms each quote still exists on the official page.
- **Design:** a new identity and design system, in light and dark.
- **Deploys:** production on every push to `main`, a preview for every pull request.

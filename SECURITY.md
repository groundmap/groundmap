# Security policy

## Reporting a vulnerability

Please report security problems privately, not in a public issue.

Use GitHub's private reporting: go to the [Security tab](https://github.com/groundmap/groundmap/security) and choose **Report a vulnerability**. Only the maintainers can see the report.

Include what you found, how to reproduce it, and what an attacker could do with it. We will acknowledge the report within 3 working days, keep you updated, and credit you in the fix unless you would rather stay anonymous.

## Scope

Groundmap is a static site: there are no accounts, no server-side database, and what a learner marks as known stays in their own browser. The most relevant problems are:

- content from an official doc source that reaches the reader without being sanitized (`src/lib/ingest.ts`)
- a way to make a page run script, or send a visitor somewhere unexpected
- secrets or credentials committed to the repository
- weaknesses in the CI and deploy workflows (`.github/workflows/`)

## Supported versions

Only the current `main` branch, deployed at [groundmap.vercel.app](https://groundmap.vercel.app), is supported.

# Privacy

Groundmap has no accounts, no analytics, no advertising and no tracking. It doesn't set cookies.

## What stays in your browser

Your progress is stored in your browser's `localStorage` and never sent to Groundmap or anyone else:

| Key | What it holds |
|---|---|
| `groundmap:levels` | Your level on each concept you have marked |
| `groundmap:recent` | The last concepts you opened, for "Pick up where you left off" |
| `groundmap:stack` | Technologies you said you use, to rank search |
| `groundmap:calibrated` | Whether you've answered the first-visit questions |
| `groundmap:notes` | Notes you wrote in the reader |
| `theme` | Light or dark, if you chose one |

While you read an official section, `sessionStorage` remembers which concept you came from, so you can return to it. It clears when you close the tab.

To erase everything, clear this site's data in your browser settings.

## What a share link contains

The **Share** button on a concept copies a link that includes every concept you have marked as known, in its `known=` parameter, so the other person sees the same path. Anyone with the link can read that list. To share the page without it, copy the address from your browser instead.

## The host

The site is served by [Vercel](https://vercel.com). Like any web host, Vercel processes standard request data, such as IP addresses, to deliver pages and protect the service; see [Vercel's privacy notice](https://vercel.com/legal/privacy-policy). Groundmap doesn't add analytics on top.

## Links out

Official documentation opens on its own site, under that site's privacy terms. The reader shows sections Groundmap already copied at build time, so reading them doesn't contact the source.

## Questions

Open a [discussion](https://github.com/groundmap/groundmap/discussions), or for anything sensitive, report it privately as described in [SECURITY.md](../SECURITY.md).

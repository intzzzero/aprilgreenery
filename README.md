# aprilgreenery

The official website of aprilgreenery, an independent game studio: https://aprilgreenery.com/

Static Astro site. Requirements and release criteria are in [`PRD.md`](PRD.md).

## Commands

```sh
pnpm install
pnpm dev             # http://localhost:4321
pnpm check           # types and content schemas
pnpm lint
pnpm check:contrast  # WCAG contrast of the color tokens
pnpm build           # static output in dist/
pnpm check:dist      # audits dist/: meta tags, sitemap, links, leftovers, unverified emails
pnpm preview         # serve dist/
pnpm brand:assets    # redraw og-default.png (logo) and favicons (🌱)
```

Node 22.12 or later (`.nvmrc`), pnpm from `packageManager`.

## Where things live

| To change                                    | Edit                                              |
| -------------------------------------------- | ------------------------------------------------- |
| Copy, menu, contacts, status line, SEO       | `src/config.ts`                                   |
| Colors and type                              | `src/styles/theme.css`, fonts in `astro.config.mjs` |
| Content schemas                              | `src/content.config.ts`                           |
| Content queries (visibility rules)           | `src/lib/content.ts`                              |
| Steam links and UTM parameters               | `src/lib/steam.ts`                                |
| Pages                                        | `src/pages/`                                      |

## Publishing rules

- **This repository is public.** Anything committed is visible, even if the site hides it.
  Keep unannounced games, art and copy out of Git: work on them under
  `src/content/games/_drafts/` (git-ignored, never read by the build) until they are approved.
- A game appears on the site only with `visibility: public`. The first game's pre-announcement
  status line is `ui.firstGame` in `src/config.ts`.
- `steamStoreLive: true` only after the store page opens for a signed-out visitor. It requires a
  numeric `steamAppId`; the build fails otherwise.
- Only one `featured: true` game per locale; the build fails otherwise.
- A contact address is printed only when `verified: true` in `site.publicContacts`. Set it after
  a message sent from outside the domain has been received and answered.

## Adding a game

`src/content/games/<slug>/index.md`, with images beside it:

```md
---
slug: my-game
locale: en
title: My Game
summary: One sentence.
status: in-development # in-development | coming-soon | released
visibility: public
cover: { src: ./cover.png, alt: What the key art shows }
screenshots:
  - { src: ./shot-1.png, alt: What the screenshot shows }
releaseDate: '2027'
steamAppId: '1234560'
steamStoreLive: false
featured: true
---

Longer description.
```

## Deployment

`pnpm build` writes a static site to `dist/`. Planned host: Cloudflare Pages (build command
`pnpm build`, output `dist`). Preview builds there (any branch except `main`) get `noindex` and a
disallow-all `robots.txt`; set `NOINDEX=1` to force that elsewhere.

## Credits

Built on the Vitrine Astro theme by ondelva (MIT). See [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).
The aprilgreenery logo, brand images and site copy are not covered by that license.

# Beekumi website

The landing page and docs for [Beekumi](https://github.com/cachewraith/wraithgrid). Vite,
React 19, TypeScript and plain CSS; prerendered to static HTML.

## Run

```sh
bun install
bun run dev                       # http://localhost:5173
bun run build && bun run preview  # production build under the real CSP, http://localhost:4173
```

## Check

```sh
bun run lint && bun run typecheck && bun run test
```

## Where things are

- `src/content.ts`: all page copy (features, FAQ, shortcuts, install). Facts come from the app's
  README and `docs/WHATS-NEW.md`.
- `src/docs/pages.ts`: the `/docs` pages, as data.
- `src/lib/pages.ts`: the standalone page `/changelog` (every release's notes, rendered by
  `src/lib/markdown.ts` as React elements). Its title is in `PAGES` in `src/content.ts`.
- Log in goes to the web app (`WEB_APP_URL` in `src/lib/release.ts`,
  `VITE_WEB_APP_URL` overrides it); chatting with a Git repo lives there, after log-in.
- `feedback.html` + `src/feedback.ts`: the feedback form, sent to the server's `POST /v1/feedback`
  (its `WEBSITE_ORIGINS` must list this site); pictures only when its config says it takes them.
- `scripts/prerender.mjs`: static HTML per page plus `robots.txt`, `sitemap.xml`, `llms.txt`.
- `src/styles/tokens.css`: colors, fonts and radii. They are the app's Graphite theme, so the pages and
  the screenshots look like one surface.
- `public/screenshots/`: pictures of the app, dark and light. `bun run assets <folder>` makes the WebP
  files from PNGs named `<screen>-<theme>.png` (2880×1800).

The version, download links and `/changelog` notes come from the GitHub Releases API (in the
browser, and at build time for SEO), so redeploy after each app release. The build call is
unauthenticated unless `GITHUB_TOKEN` is set; when GitHub doesn't answer, the build still
succeeds and the changelog fills in from the browser's own call.

## Deploy

Vercel, with `vercel.json` (Bun install and build, output `dist`). Set `SITE_URL` for a custom
domain.

MIT. Not affiliated with the makers of the tools Beekumi runs.

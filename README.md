# oriz-watch-order

Legal watch orders (release, story, fan) for 20 franchises, with a watchlist, continue watching and checkboxes stored in the browser. Served at `oriz.in/watch/order/`.

- Build: `cd site && pnpm install && pnpm build`
- Data: `.github/workflows/data.yml` refreshes TMDB India providers daily when the `TMDB_KEY` secret exists. Otherwise the committed JSON is used. Data from TMDB; this product is not endorsed by TMDB.
- Legal sources only. No unlicensed streams.
- Progress remains in this browser. Loading or saving failures are shown without replacing saved progress; check browser storage access/space and retry. Unreadable records are left unchanged rather than reset automatically.
- Export progress includes only watched entries, the watchlist and the last selected title. It does not export unrelated fields stored under the progress key.
- Scoped storage regression check: `node --test site/tests/progress.test.mjs`.

License: MIT.

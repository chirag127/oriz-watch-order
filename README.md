# oriz-watch-order

Legal watch orders (release, story, fan) for 20 franchises, with a watchlist, continue watching and checkboxes stored in the browser. Served at `oriz.in/watch/order/`.

- Build: `cd site && pnpm install && pnpm build`
- Data: `.github/workflows/data.yml` refreshes TMDB India providers daily when the `TMDB_KEY` secret exists. Otherwise the committed JSON is used. Data from TMDB; this product is not endorsed by TMDB.
- Legal sources only. No unlicensed streams.

License: AGPL-3.0-or-later.

// Fetch TMDB India watch providers for every film title. Skips cleanly with no TMDB_KEY.
import fs from 'node:fs';
const key = process.env.TMDB_KEY;
if (!key) {
  console.log('No TMDB_KEY; keeping committed providers.json');
  process.exit(0);
}
const root = new URL('../site/src/data/', import.meta.url);
const list = JSON.parse(fs.readFileSync(new URL('franchises.json', root), 'utf8'));
const out = { updated: new Date().toISOString(), region: 'IN', titles: {} };
for (const f of list) {
  for (const t of f.release) {
    const m = t.match(/^(.*) \((\d{4})\)$/);
    if (!m) continue;
    const type = f.kind === 'anime' ? 'tv' : 'movie';
    const s = await (
      await fetch(`https://api.themoviedb.org/3/search/${type}?query=${encodeURIComponent(m[1])}&api_key=${key}`)
    ).json();
    const id = s.results?.[0]?.id;
    if (!id) continue;
    const p = await (await fetch(`https://api.themoviedb.org/3/${type}/${id}/watch/providers?api_key=${key}`)).json();
    out.titles[t] = {
      id,
      link: p.results?.IN?.link ?? null,
      flatrate: (p.results?.IN?.flatrate ?? []).map(x => x.provider_name),
    };
  }
}
fs.writeFileSync(new URL('providers.json', root), JSON.stringify(out, null, 1) + '\n');
console.log('Wrote', Object.keys(out.titles).length, 'titles');

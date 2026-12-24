import { useEffect, useState } from 'react';

type Props = { slug: string; name: string; orders: Record<string, string[]> };
const KEY = 'oriz-watch-order:v1';
type Store = { seen: Record<string, boolean>; list: string[]; last: Record<string, string> };

export function load(): Store {
  const raw = localStorage.getItem(KEY);
  if (raw === null) return { seen: {}, list: [], last: {} };
  const v = JSON.parse(raw);
  const record = (value: unknown) => value !== null && typeof value === 'object' && !Array.isArray(value);
  if (!record(v) || !record(v.seen) || !Array.isArray(v.list) ||
      !v.list.every((item: unknown) => typeof item === 'string') ||
      !Object.values(v.seen).every(value => typeof value === 'boolean') ||
      (v.last !== undefined && (!record(v.last) || !Object.values(v.last).every(value => typeof value === 'string')))) {
    throw new Error('Invalid saved progress');
  }
  return { seen: { ...v.seen }, list: [...v.list], last: { ...v.last } };
}
function save(s: Store) {
  localStorage.setItem(KEY, JSON.stringify(s));
}

const services = [
  ['Netflix', 'https://www.netflix.com/search?q='],
  ['Prime Video', 'https://www.primevideo.com/search/?phrase='],
  ['JioHotstar', 'https://www.hotstar.com/in/explore?search_query='],
  ['Crunchyroll', 'https://www.crunchyroll.com/search?q='],
] as const;

export default function OrderList({ slug, name, orders }: Props) {
  const tabs = Object.keys(orders);
  const [tab, setTab] = useState(tabs[0]);
  const [s, setS] = useState<Store>({ seen: {}, list: [], last: {} });
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    try {
      setS(load());
      setReady(true);
    } catch {
      setError('Saved progress could not be read. It has not been changed. Check browser storage access and reload to try again.');
    }
  }, []);
  const upd = (f: (x: Store) => void) => {
    try {
      const n = load();
      f(n);
      save(n);
      setS(n);
      setError('');
    } catch {
      setError('Progress could not be saved. Your previous progress has not been changed. Check browser storage access or space and try again.');
    }
  };
  const items = orders[tab];
  const done = items.filter(t => s.seen[`${slug}|${t}`]).length;
  const next = items.find(t => !s.seen[`${slug}|${t}`]);
  const inList = s.list.includes(slug);
  return (
    <div>
      {error && <p role="alert" className="mb-3 text-destructive">{error}</p>}
      {!ready && !error && <p role="status">Loading saved progress…</p>}
      <div className="flex flex-wrap gap-2">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Watch order">
          {tabs.map(t => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={t === tab}
              onClick={() => setTab(t)}
              className={`rounded-md border px-3 py-1 ${t === tab ? 'bg-primary text-primary-foreground' : ''}`}
            >
              {t}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="rounded-md border px-3 py-1"
          disabled={!ready}
          onClick={() =>
            upd(x => {
              x.list = x.list.includes(slug) ? x.list.filter(y => y !== slug) : [...x.list, slug];
            })
          }
        >
          {inList ? 'Remove from watchlist' : 'Add to watchlist'}
        </button>
      </div>
      <p className="mt-3">
        {done} of {items.length} watched. {next ? `Continue with: ${next}` : 'All done.'}
      </p>
      <ol className="mt-4 space-y-3">
        {items.map((t, i) => {
          const k = `${slug}|${t}`;
          const q = encodeURIComponent(t.replace(/\s*\(\d{4}\)$/, ''));
          return (
            <li key={t} className="rounded-lg border p-3">
              <label className="flex items-center gap-3 text-lg">
                <input
                  type="checkbox"
                  className="size-5"
                  checked={!!s.seen[k]}
                  disabled={!ready}
                  onChange={e =>
                    upd(x => {
                      x.seen[k] = e.target.checked;
                      x.last[slug] = t;
                    })
                  }
                />
                <span>
                  {i + 1}. {t}
                </span>
              </label>
              <p className="mt-1 text-sm text-muted-foreground">
                Find it legally:{' '}
                {services.map(([n, u], j) => (
                  <span key={n}>
                    {j ? ', ' : ''}
                    <a className="underline" rel="noopener" target="_blank" href={u + q}>
                      {n}
                    </a>
                  </span>
                ))}
              </p>
            </li>
          );
        })}
      </ol>
      <button
        className="mt-4 rounded-md border px-3 py-1"
        disabled={!ready}
        onClick={() => {
          const b = new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(b);
          a.download = 'oriz-watch-progress.json';
          a.click();
        }}
      >
        Export progress
      </button>
      <span className="sr-only">{name}</span>
    </div>
  );
}

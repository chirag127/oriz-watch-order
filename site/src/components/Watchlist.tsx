import { useEffect, useState } from 'react';

type F = { slug: string; name: string; release: string[] };
export default function Watchlist({ all, base }: { all: F[]; base: string }) {
  const [s, setS] = useState<{ seen: Record<string, boolean>; list: string[] } | null>(null);
  useEffect(() => {
    try {
      setS(JSON.parse(localStorage.getItem('oriz-watch-order:v1') || 'null'));
    } catch {}
  }, []);
  const mine = all.filter(f => s?.list?.includes(f.slug));
  if (!mine.length)
    return <p className="text-muted-foreground">Your watchlist is empty. Open a franchise and add it.</p>;
  return (
    <ul className="space-y-2">
      {mine.map(f => {
        const next = f.release.find(t => !s?.seen?.[`${f.slug}|${t}`]);
        return (
          <li key={f.slug}>
            <a className="underline" href={`${base}${f.slug}/`}>
              {f.name}
            </a>
            : {next ? `continue with ${next}` : 'done'}
          </li>
        );
      })}
    </ul>
  );
}

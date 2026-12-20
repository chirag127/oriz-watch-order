// Build-output check: the site uses the shared kit shell (header, sidebar, cards, footer). Run after `pnpm build`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const page = (p) => readFileSync(new URL(`../out/${p}index.html`, import.meta.url), 'utf8');
const pages = { home: page(''), mcu: page('mcu/') };
const headerOf = (h) => h.match(/<header data-oriz-header[\s\S]*?<\/header>/)?.[0] ?? '';

for (const [name, h] of Object.entries(pages)) {
  test(`${name}: kit header has no pills and nothing sticky`, () => {
    const header = headerOf(h);
    assert.ok(header, 'kit header present');
    assert.doesNotMatch(header, /rounded-full/);
    assert.doesNotMatch(h, /\bsticky\b/);
  });
  test(`${name}: kit sidebar with Films and Anime groups`, () => {
    assert.match(h, /<nav aria-label="Watch orders"[^>]*>/);
    assert.match(h, /Films/);
    assert.match(h, /Anime/);
  });
  test(`${name}: kit footer says AGPL-3.0-or-later, links Cookies, no MIT`, () => {
    const footer = h.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';
    assert.match(footer, /AGPL-3\.0-or-later/);
    assert.match(footer, /href="\/legal\/cookies\/"[^>]*>Cookies</);
    assert.doesNotMatch(h, /\bMIT\b/);
  });
  test(`${name}: links to franchise pages are base-aware`, () => {
    assert.doesNotMatch(h, /href="\/(mcu|star-wars|naruto)\//);
  });
}

test('home: franchises use kit link cards with descriptions', () => {
  const cards = pages.home.match(/data-oriz-card-description/g) ?? [];
  assert.ok(cards.length >= 20, `expected 20 card descriptions, got ${cards.length}`);
  assert.match(pages.home, /href="\/watch\/order\/mcu\/"/);
});

test('inner page: the tablist holds only tabs (axe aria-required-children)', () => {
  const list = pages.mcu.match(/role="tablist"[^>]*>([\s\S]*?)<\/div>/)?.[1] ?? '';
  assert.ok(list, 'tablist present');
  const buttons = list.match(/<button[^>]*>/g) ?? [];
  assert.ok(buttons.length > 0);
  for (const b of buttons) assert.match(b, /role="tab"/);
});

test('inner page: sidebar marks the current franchise', () => {
  assert.match(pages.mcu, /<a href="\/watch\/order\/mcu\/" aria-current="page"/);
  assert.match(pages.mcu, /<link rel="canonical" href="https:\/\/oriz\.in\/watch\/order\/mcu\/"/);
});

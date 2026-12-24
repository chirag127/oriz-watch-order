import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { test } from 'node:test';
import vm from 'node:vm';

const source = readFileSync(new URL('../src/components/OrderList.tsx', import.meta.url), 'utf8');
function store(raw, failWrite = false) {
  const storage = { value: raw, getItem() { return this.value; }, setItem(_key, value) { if (failWrite) throw new Error('Storage full'); this.value = value; } };
  const context = vm.createContext({ localStorage: storage });
  vm.runInContext(stripTypeScriptTypes(source.slice(source.indexOf('const KEY'), source.indexOf('const services')).replace('export function load', 'function load')), context);
  return { storage, load: () => vm.runInContext('load()', context), save: value => { context.value = value; vm.runInContext('save(value)', context); } };
}

test('legacy progress without last remains usable and preserves watched entries', () => {
  const s = store(JSON.stringify({ seen: { 'mcu|Film': true }, list: ['mcu'] }));
  const loaded = s.load();
  assert.deepEqual(JSON.parse(JSON.stringify(loaded.last)), {});
  assert.equal(loaded.seen['mcu|Film'], true);
});
test('unreadable progress is not silently replaced by empty progress', () => {
  const s = store('{broken');
  assert.throws(() => s.load());
  assert.equal(s.storage.value, '{broken');
});
test('failed save is reported and leaves prior progress unchanged', () => {
  const before = JSON.stringify({ seen: {}, list: ['mcu'], last: {} });
  const s = store(before, true);
  assert.throws(() => s.save({ seen: {}, list: [], last: {} }), /Storage full/);
  assert.equal(s.storage.value, before);
});
test('progress export does not include unrelated stored fields', () => {
  const s = store(JSON.stringify({ seen: {}, list: ['mcu'], last: {}, token: 'synthetic-not-a-secret' }));
  assert.equal(JSON.stringify(s.load()).includes('synthetic-not-a-secret'), false);
});

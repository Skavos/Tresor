import 'fake-indexeddb/auto';
import { IDBFactory } from 'fake-indexeddb';
import { beforeEach, describe, expect, it } from 'vitest';
import css from '../../index.css?raw';
import { ago, confirmSaved, isDue, loadState, prepare, type Box } from '../backup';

const memory = new Map<string, string>();
globalThis.localStorage = {
  getItem: (k: string) => memory.get(k) ?? null,
  setItem: (k: string, v: string) => void memory.set(k, v),
} as Storage;

beforeEach(() => {
  memory.clear();
  globalThis.indexedDB = new IDBFactory();
});

/** Builds another app's database: store → [key path, rows]. */
const seed = (name: string, stores: Record<string, [string, object[]]>, version = 10) =>
  new Promise<void>((ok, fail) => {
    const r = indexedDB.open(name, version);
    r.onupgradeneeded = () => {
      for (const [s, [keyPath, rows]] of Object.entries(stores)) {
        const store = r.result.createObjectStore(s, { keyPath, autoIncrement: true });
        rows.forEach((row) => store.put(row));
      }
    };
    r.onsuccess = () => (r.result.close(), ok());
    r.onerror = () => fail(r.error);
  });
const read = (name: string, store: string, key: string) =>
  new Promise<Record<string, unknown>>((ok) => {
    const r = indexedDB.open(name);
    r.onsuccess = () => {
      const g = r.result.transaction(store).objectStore(store).get(key);
      g.onsuccess = () => (r.result.close(), ok(g.result));
    };
  });

const recall = (extra: Record<string, [string, object[]]> = {}) =>
  seed('engram', {
    decks: ['id', [{ id: 'd' }]], cards: ['id', [{ id: 'c', createdAt: new Date(0) }]], reviewLogs: ['id', [{ id: 1, cardId: 'c' }]], drafts: ['id', []],
    settings: ['key', [{ key: 'settings', dailyMinutes: 20, geminiApiKey: 'geheim', geminiModel: 'x', studyCue: 'Bahn' }]],
    media: ['name', [{ name: 'b.png', type: 'image/png', bytes: new Uint8Array([1, 2, 3]) }]], ...extra,
  });
const dagobert = () =>
  seed('dagobert', { accounts: ['id', []], categories: ['id', []], txs: ['id', [{ id: 't', cents: 5 }]], recurring: ['id', []], wishes: ['id', []], settings: ['id', [{ id: 'main', weeklyLimitCents: 100 }]] });
const bjj = () =>
  seed('bjj', { trainings: ['id', [{ id: 't', day: '2026-12-22', createdAt: 1, stuck: ['side-u'] }]], focuses: ['id', []], answers: ['id', []], settings: ['id', [{ id: 'main', backupQuietUntil: 5 }]] });
const klarheit = () =>
  memory.set('klarheit_gtd_v2', JSON.stringify({ version: 2, tasks: [{ id: 'a', title: 'A', status: 'next' }, { id: 'b', title: 'B', status: 'done' }], events: [], settings: { nextcloud: { username: 'ich', password: 'geheim' } } }));

const status = (p: Awaited<ReturnType<typeof prepare>>) => Object.fromEntries(p.boxes.map((b) => [b.app.id, b.status]));

describe('prepare', () => {
  it('never creates a database for an app that was not used here', async () => {
    const p = await prepare();
    expect(p.json).toBeNull();
    expect(Object.values(status(p))).toEqual(['missing', 'missing', 'missing', 'missing', 'missing']);
    expect(await indexedDB.databases()).toEqual([]);
  });

  it('writes each app in its own format and leaves the secrets out', async () => {
    klarheit();
    await recall();
    await dagobert();
    await bjj();
    const p = await prepare(new Date('2026-12-22T10:00:00Z'));
    expect(p.json).not.toContain('geheim');
    const file = JSON.parse(p.json!);
    expect(file).toMatchObject({ format: 'tresor-sicherung', version: 1, apps: { recall: { format: 'engram-backup', version: 2 }, dagobert: { format: 'dagobert-backup', version: 1 }, bjj: { format: 'bjj-backup', version: 1 } } });
    expect(Object.keys(file.apps)).toEqual(['klarheit', 'recall', 'dagobert', 'bjj']);
    expect(file.apps.recall.settings).toEqual({ dailyMinutes: 20, studyCue: 'Bahn', lastBackupAt: '2026-12-22T10:00:00.000Z' });
    expect(file.apps.recall.media).toEqual([{ name: 'b.png', type: 'image/png', data: 'AQID' }]);
    expect(file.apps.recall.reviewLogs).toEqual([{ cardId: 'c' }]);
    expect(file.apps.dagobert.data.txs).toEqual([{ id: 't', cents: 5 }]);
    expect(file.apps.bjj.data).toEqual({ trainings: [{ id: 't', day: '2026-12-22', createdAt: 1, stuck: ['side-u'] }], focuses: [], answers: [], settings: [{ id: 'main', backupQuietUntil: 5, lastBackupAt: Date.UTC(2026, 11, 22, 10) }] });
    expect(p.boxes[0]!.summary).toBe('1 offene Aufgabe');
    expect(p.boxes[4]!.summary).toBe('1 Training');
  });

  it('refuses an app that has data it does not know, and saves the others', async () => {
    await recall({ neu: ['id', []] });
    await dagobert();
    const p = await prepare();
    expect(status(p)).toMatchObject({ recall: 'outdated', dagobert: 'open' });
    expect(Object.keys(JSON.parse(p.json!).apps)).toEqual(['dagobert']);
  });
});

describe('confirmSaved', () => {
  it('closes the doors, tells the apps, and opens a door again when something new comes in', async () => {
    klarheit();
    await recall();
    await dagobert();
    await bjj();
    const p = await prepare();
    await confirmSaved(p);
    expect(loadState().at).toBe(p.at.getTime());
    expect(status(await prepare())).toEqual({ klarheit: 'saved', kilo: 'missing', recall: 'saved', dagobert: 'saved', bjj: 'saved' });
    expect(await read('bjj', 'settings', 'main')).toEqual({ id: 'main', backupQuietUntil: 5, lastBackupAt: p.at.getTime() });
    expect(await read('engram', 'settings', 'settings')).toMatchObject({ geminiApiKey: 'geheim', lastBackupAt: p.at });
    expect(await read('dagobert', 'settings', 'main')).toMatchObject({ weeklyLimitCents: 100, lastBackupAt: p.at.getTime() });
    const k = JSON.parse(memory.get('klarheit_gtd_v2')!);
    expect(k.settings.nextcloud.password).toBe('geheim');
    k.tasks[0].title = 'neu';
    memory.set('klarheit_gtd_v2', JSON.stringify(k));
    expect(status(await prepare())).toMatchObject({ klarheit: 'open', dagobert: 'saved' });
  });
});

it('ago', () => {
  const now = new Date(2026, 11, 22, 9);
  expect(ago(new Date(2026, 11, 22, 1).getTime(), now)).toBe('heute');
  expect(ago(new Date(2026, 11, 21, 23).getTime(), now)).toBe('gestern');
  expect(ago(new Date(2026, 11, 17).getTime(), now)).toBe('vor 5 Tagen');
  expect(ago(new Date(2026, 10, 1).getTime(), now)).toBe('am 1. November 2026');
});

describe('isDue', () => {
  it('reminds after 30 days, but only if there is something new and a file before', () => {
    const now = new Date(2026, 11, 22);
    const box = (status: Box['status']) => [{ status } as Box];
    const days = (n: number) => now.getTime() - n * 86_400_000;
    expect(isDue(box('open'), days(31), now)).toBe(true);
    expect(isDue(box('open'), days(29), now)).toBe(false);
    expect(isDue(box('saved'), days(31), now)).toBe(false);
    expect(isDue(box('open'), undefined, now)).toBe(false);
  });
});

describe('Kontraste', () => {
  const lum = (h: string) => {
    const f = (i: number) => ((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))(parseInt(h.slice(i, i + 2), 16) / 255);
    return 0.2126 * f(1) + 0.7152 * f(3) + 0.0722 * f(5);
  };
  const ratio = (a: string, b: string) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x! + 0.05) / (y! + 0.05);
  };
  const blocks = css.split('prefers-color-scheme: dark');
  it.each([['hell', blocks[0]!], ['dunkel', blocks[1]!]])('%s', (_, text) => {
    const c = Object.fromEntries([...text.matchAll(/--([\w-]+): (#[0-9a-f]{6})/g)].map((m) => [m[1]!, m[2]!]));
    for (const [a, b] of [['ink', 'wall'], ['ink', 'door'], ['muted', 'wall']]) expect(ratio(c[a!]!, c[b!]!), `${a}/${b}`).toBeGreaterThanOrEqual(6.5);
    expect(ratio(c['on-act']!, c.act!)).toBeGreaterThanOrEqual(7);
    for (const bg of ['wall', 'door']) expect(ratio(c.edge!, c[bg]!)).toBeGreaterThanOrEqual(3);
  });
});

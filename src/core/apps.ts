import { patchRow, readAll } from './idb';

/**
 * The apps Tresor knows. `read` returns exactly what the app's own „Sicherung speichern“ would
 * write, so the app itself can load it again. Nothing is ever restored from here.
 */
export type AppId = 'klarheit' | 'kilo' | 'recall' | 'dagobert' | 'bjj';

export interface Snapshot {
  /** The app's own backup format. */
  data: Record<string, unknown>;
  /** What is inside, in one short line. */
  summary: string;
  /** Only what the user entered: tells whether something is new since the last backup. */
  content: unknown;
}

export interface AppDef {
  id: AppId;
  name: string;
  /** Path on the same address. */
  path: string;
  /** Where the app loads a backup. */
  restore: string;
  read: (now: Date) => Promise<Snapshot | null>;
  /** Tells the app that it was backed up, so that it does not remind. */
  mark?: (now: Date) => Promise<void>;
}

type Row = Record<string, unknown>;

const count = (n: number, one: string, many: string) => `${n.toLocaleString('de-DE')} ${n === 1 ? one : many}`;
const localDay = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function toBase64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

const KLARHEIT_KEY = 'klarheit_gtd_v2';

function klarheitState(): (Row & { tasks: Row[]; settings?: Row }) | null {
  const raw = localStorage.getItem(KLARHEIT_KEY);
  const state = raw ? JSON.parse(raw) : null;
  return state && Array.isArray(state.tasks) ? state : null;
}

const klarheit: AppDef = {
  id: 'klarheit',
  name: 'Klarheit',
  path: '/klarheit/',
  restore: 'Einstellungen, Sicherung und Zurücksetzen',
  async read(now) {
    const state = klarheitState();
    if (!state) return null;
    const settings = state.settings ?? {};
    return {
      // Like Klarheit's own backup: without the Nextcloud password.
      data: { ...state, settings: { ...settings, lastBackupAt: localDay(now), nextcloud: { ...(settings.nextcloud as Row | undefined), password: '' } } },
      summary: count(state.tasks.filter((t) => t.status !== 'done').length, 'offene Aufgabe', 'offene Aufgaben'),
      // Without the sync's own fields, which change although nothing was edited.
      content: state.tasks.map((t) => [t.id, t.title, t.details, t.status, t.dueDate, t.startDate, t.projectId, t.whenWhere, t.planB]),
    };
  },
  async mark(now) {
    const state = klarheitState();
    if (state) localStorage.setItem(KLARHEIT_KEY, JSON.stringify({ ...state, settings: { ...state.settings, lastBackupAt: localDay(now) } }));
  },
};

const kilo: AppDef = {
  id: 'kilo',
  name: 'Kilo',
  path: '/kilo/',
  restore: 'Einstellungen, Sicherung',
  async read(now) {
    const t = await readAll('kilo-strength-db', ['exercises', 'gymProfiles', 'plans', 'planDays', 'workoutSessions', 'setLogs', 'settings']);
    if (!t) return null;
    const { settings, ...content } = t;
    const done = (t.workoutSessions as Row[]).filter((s) => s.completedAt && !s.isDeleted).length;
    return { data: { schemaVersion: 1, exportedAt: now.toISOString(), ...content, settings: (settings as Row[]).map((s) => ({ ...s, lastBackupAt: now.toISOString() })) }, summary: count(done, 'Training', 'Trainings'), content };
  },
  mark: (now) => patchRow('kilo-strength-db', 'settings', 'default', { lastBackupAt: now.toISOString() }),
};

const recall: AppDef = {
  id: 'recall',
  name: 'Recall',
  path: '/engram/',
  restore: 'Einstellungen, Sicherung',
  async read(now) {
    const t = await readAll('engram', ['decks', 'cards', 'reviewLogs', 'drafts', 'settings', 'media']);
    if (!t) return null;
    // The Gemini key stays on the device, as in Recall's own backup.
    const { key: _key, geminiApiKey: _secret, geminiModel: _model, ...settings } = ((t.settings as Row[])[0] ?? {}) as Row;
    const media = (t.media as { name: string; type: string; bytes: Uint8Array }[]).map((m) => ({ name: m.name, type: m.type, data: toBase64(m.bytes) }));
    const reviewLogs = (t.reviewLogs as Row[]).map(({ id: _id, ...log }) => log);
    return {
      data: {
        format: 'engram-backup', version: 2, exportedAt: now, decks: t.decks, cards: t.cards, reviewLogs, drafts: t.drafts, media,
        settings: { dailyMinutes: 15, ...settings, lastBackupAt: now },
      },
      summary: count(t.cards!.length, 'Karte', 'Karten'),
      content: [t.decks, t.cards, t.drafts, reviewLogs.length, media.map((m) => m.name)],
    };
  },
  mark: (now) => patchRow('engram', 'settings', 'settings', { lastBackupAt: now }),
};

const dagobert: AppDef = {
  id: 'dagobert',
  name: 'Dagobert',
  path: '/Dagobert/',
  restore: 'Einstellungen, Importieren, exportieren, löschen',
  async read(now) {
    const t = await readAll('dagobert', ['accounts', 'categories', 'txs', 'recurring', 'wishes', 'settings']);
    if (!t) return null;
    const { settings: rows, ...content } = t;
    const { id: _id, ...settings } = ((rows as Row[])[0] ?? {}) as Row;
    return {
      data: { format: 'dagobert-backup', version: 1, exportedAt: now.toISOString(), data: { ...content, settings: { ...settings, lastBackupAt: now.getTime() } } },
      summary: count(t.txs!.length, 'Buchung', 'Buchungen'),
      content,
    };
  },
  mark: (now) => patchRow('dagobert', 'settings', 'main', { lastBackupAt: now.getTime() }),
};

const bjj: AppDef = {
  id: 'bjj',
  name: 'BJJ',
  path: '/bjj/',
  restore: 'Einstellungen, Sicherung',
  async read(now) {
    const t = await readAll('bjj', ['trainings', 'focuses', 'answers', 'settings']);
    if (!t) return null;
    // Without the settings: a half-written entry or a date is nothing new to save.
    const { settings, ...content } = t;
    return {
      data: { format: 'bjj-backup', version: 1, exportedAt: now.toISOString(), data: { ...content, settings: [{ ...(settings as Row[])[0], id: 'main', lastBackupAt: now.getTime() }] } },
      summary: count(t.trainings!.length, 'Training', 'Trainings'),
      content,
    };
  },
  mark: (now) => patchRow('bjj', 'settings', 'main', { lastBackupAt: now.getTime() }),
};

export const APPS: readonly AppDef[] = [klarheit, kilo, recall, dagobert, bjj];

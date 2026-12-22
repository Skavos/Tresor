import { FORMAT, STATE_KEY } from '../config';
import { APPS, type AppDef, type AppId } from './apps';
import { UnknownStores } from './idb';

/** `open`: there is something that is not in any backup yet. */
export type Status = 'missing' | 'open' | 'saved' | 'outdated' | 'error';

export interface Box {
  app: AppDef;
  status: Status;
  summary: string;
  print?: string;
}

export interface Prepared {
  boxes: Box[];
  /** The finished file; null if there is nothing to save. */
  json: string | null;
  at: Date;
}

/** Last backup: when, and a fingerprint of each app's content at that time. */
export interface State {
  at?: number;
  prints: Partial<Record<AppId, string>>;
}

export function loadState(): State {
  try {
    const s = JSON.parse(localStorage.getItem(STATE_KEY) ?? '');
    return { at: typeof s.at === 'number' ? s.at : undefined, prints: s.prints ?? {} };
  } catch {
    return { prints: {} };
  }
}

async function fingerprint(content: unknown): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(content)));
  return [...new Uint8Array(hash)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Reads all apps and builds the one file. An app that cannot be read never stops the others. */
export async function prepare(now = new Date(), state = loadState()): Promise<Prepared> {
  const parts: string[] = [];
  const boxes: Box[] = [];
  for (const app of APPS) {
    try {
      const snap = await app.read(now);
      if (!snap) {
        boxes.push({ app, status: 'missing', summary: '' });
        continue;
      }
      const print = await fingerprint(snap.content);
      parts.push(`${JSON.stringify(app.id)}:${JSON.stringify(snap.data)}`);
      boxes.push({ app, status: state.prints[app.id] === print ? 'saved' : 'open', summary: snap.summary, print });
    } catch (e) {
      console.warn(app.name, e);
      boxes.push({ app, status: e instanceof UnknownStores ? 'outdated' : 'error', summary: '' });
    }
  }
  const head = `"format":${JSON.stringify(FORMAT)},"version":1,"exportedAt":${JSON.stringify(now.toISOString())}`;
  return { boxes, json: parts.length ? `{${head},"apps":{${parts.join(',')}}}` : null, at: now };
}

/** After the file is really out: remember what it held and tell the apps. */
export async function confirmSaved(p: Prepared): Promise<void> {
  const state = loadState();
  for (const b of p.boxes) if (b.print) state.prints[b.app.id] = b.print;
  localStorage.setItem(STATE_KEY, JSON.stringify({ at: p.at.getTime(), prints: state.prints }));
  await Promise.all(p.boxes.filter((b) => b.print).map((b) => b.app.mark?.(p.at).catch((e) => console.warn(b.app.name, e))));
}

/** A reminder, nothing more: something is new and the last file is a month old. */
export const isDue = (boxes: readonly Box[], at: number | undefined, now = new Date()): boolean =>
  at !== undefined && now.getTime() - at > 30 * 86_400_000 && boxes.some((b) => b.status === 'open');

const dayStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** „heute“, „gestern“, „vor 5 Tagen“, from two weeks on the date. */
export function ago(at: number, now = new Date()): string {
  const days = Math.round((dayStart(now) - dayStart(new Date(at))) / 86_400_000);
  if (days <= 0) return 'heute';
  if (days === 1) return 'gestern';
  if (days < 14) return `vor ${days} Tagen`;
  return `am ${new Date(at).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}`;
}

export const fileDay = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);

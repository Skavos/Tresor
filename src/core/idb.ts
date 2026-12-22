/**
 * Reading another app's database without ever changing it by accident. Opening a database that does
 * not exist would create an empty one, and the app would later fail on it. So: look first, open
 * without a version, and abort if the browser wants to create it anyway.
 */
export class UnknownStores extends Error {}

const done = <T>(r: IDBRequest<T>): Promise<T> =>
  new Promise((ok, fail) => {
    r.onsuccess = () => ok(r.result);
    r.onerror = () => fail(r.error);
  });

async function open(name: string): Promise<IDBDatabase | null> {
  if (indexedDB.databases && !(await indexedDB.databases()).some((d) => d.name === name)) return null;
  return new Promise((ok, fail) => {
    const r = indexedDB.open(name);
    let created = false;
    r.onupgradeneeded = () => {
      created = true;
      r.transaction?.abort();
    };
    r.onsuccess = () => {
      // Never stand in the way when the app wants to update its database.
      r.result.onversionchange = () => r.result.close();
      ok(r.result);
    };
    r.onerror = (e) => {
      e.preventDefault();
      if (created) ok(null);
      else fail(r.error);
    };
  });
}

/**
 * All rows of all stores, read in one transaction. Null: the app was never used in this browser.
 * A store this app does not know means the other app has moved on: refuse, instead of silently
 * leaving data out.
 */
export async function readAll(name: string, stores: readonly string[]): Promise<Record<string, unknown[]> | null> {
  const db = await open(name);
  if (!db) return null;
  try {
    const found = [...db.objectStoreNames];
    if (found.length !== stores.length || !stores.every((s) => found.includes(s))) throw new UnknownStores(name);
    const tx = db.transaction(found, 'readonly');
    const rows = await Promise.all(stores.map((s) => done(tx.objectStore(s).getAll())));
    return Object.fromEntries(stores.map((s, i) => [s, rows[i]!]));
  } finally {
    db.close();
  }
}

/** Changes fields of one existing row; does nothing if the database or the row is missing. */
export async function patchRow(name: string, store: string, key: string, patch: Record<string, unknown>): Promise<void> {
  const db = await open(name);
  if (!db) return;
  try {
    if (!db.objectStoreNames.contains(store)) return;
    const tx = db.transaction(store, 'readwrite');
    const row = (await done(tx.objectStore(store).get(key))) as object | undefined;
    if (row) await done(tx.objectStore(store).put({ ...row, ...patch }));
  } finally {
    db.close();
  }
}

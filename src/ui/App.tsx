import { useCallback, useEffect, useRef, useState } from 'react';
import { APP_NAME } from '../config';
import { APPS } from '../core/apps';
import { ago, confirmSaved, loadState, prepare, type Prepared } from '../core/backup';
import { handOver } from '../core/handover';
import { Locker } from './Locker';

export function App() {
  const [prepared, setPrepared] = useState<Prepared | null>(null);
  const [state, setState] = useState(loadState);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const run = useRef(0);

  /** Built before the tap: the share sheet only opens right after one, and reading images can take a while. */
  const refresh = useCallback(async () => {
    const mine = ++run.current;
    const next = await prepare();
    if (mine === run.current) {
      setPrepared(next);
      setState(loadState());
    }
  }, []);
  useEffect(() => {
    const visible = () => document.visibilityState === 'visible' && void refresh();
    visible();
    document.addEventListener('visibilitychange', visible);
    return () => document.removeEventListener('visibilitychange', visible);
  }, [refresh]);

  const save = async (how: 'share' | 'download') => {
    if (!prepared?.json) return;
    setBusy(true);
    setMessage('');
    try {
      const outcome = await handOver(prepared.json, prepared.at, how);
      if (outcome === 'cancelled') return;
      await confirmSaved(prepared);
      setMessage(outcome === 'shared' ? 'Weitergegeben. Schau kurz nach, ob die Datei angekommen ist.' : 'Liegt in „Downloads“. Kopiere sie noch an einen zweiten Ort, falls das Handy verloren geht.');
      await refresh();
    } catch (e) {
      console.warn(e);
      setMessage('Das hat nicht geklappt. Versuch es noch einmal.');
    } finally {
      setBusy(false);
    }
  };

  const boxes = prepared?.boxes ?? [];
  const found = boxes.filter((b) => b.status !== 'missing');
  const open = boxes.filter((b) => b.status === 'open');
  const failed = found.length - open.length - boxes.filter((b) => b.status === 'saved').length;
  const title = !prepared ? 'Einen Moment' : !found.length ? 'Alle Fächer leer' : open.length || failed ? (open.length === 1 && !failed ? 'Ein Fach ist offen' : `${open.length + failed} Fächer sind offen`) : 'Alles gesichert';

  return (
    <div className="mx-auto flex min-h-dvh max-w-[34rem] flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <header>
        <p className="font-bold">{APP_NAME}</p>
        <h1 className="mt-1 font-stencil text-[min(2.5rem,11vw)] leading-[1.1] hyphens-auto break-words" aria-live="polite">{title}</h1>
        <p className="mt-2 text-muted">
          {!prepared ? 'Die Fächer werden gelesen.' : !found.length ? `Öffne ${APP_NAME} in dem Browser, mit dem du deine Apps installiert hast.` : state.at ? `Letzte Sicherung ${ago(state.at)}` : 'Noch keine Sicherung'}
        </p>
      </header>

      <main className="flex-1 pb-6">
        {prepared && (
          <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-6">
            {boxes.map((b, i) => (
              <Locker key={b.app.id} box={b} number={i + 1} isNew={!!state.prints[b.app.id]} delay={i * 90} />
            ))}
          </ul>
        )}

        <details className="group mt-8 border-t border-edge">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between font-bold">
            Sicherung laden
            <svg viewBox="0 0 24 24" className="size-6 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
          </summary>
          <p>Öffne die App und wähle dort „Sicherung laden“. Jede App nimmt sich ihren Teil aus derselben Datei.</p>
          <ul className="mt-3 pb-2">
            {APPS.map((a) => (
              <li key={a.id} className="border-t border-edge/50">
                <a href={a.path} target="_blank" rel="noopener" className="flex min-h-14 flex-col justify-center py-2">
                  <span className="font-bold underline decoration-[1.5px] underline-offset-4">{a.name}</span>
                  <span className="text-[0.9375rem] text-muted">{a.restore}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="border-t border-edge/50 pt-3 text-[0.9375rem] text-muted">Die Datei ist nicht verschlüsselt und enthält auch deine Buchungen. Das Nextcloud-Passwort und der Gemini-Key sind nicht dabei. Calm hat eine eigene Sicherung in seinen Einstellungen.</p>
          <p className="py-3 text-[0.9375rem] text-muted">{APP_NAME} {__APP_VERSION__}</p>
        </details>
      </main>

      <footer className="bottom-0 -mx-5 [@media(min-height:26rem)]:sticky border-t-2 border-edge bg-wall px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        <p role="status" className={message ? 'mb-3' : ''}>{message}</p>
        <button type="button" disabled={!prepared?.json || busy} onClick={() => void save('share')} className="flex min-h-14 w-full items-center justify-center rounded-[3px] bg-act px-5 text-lg font-bold text-on-act active:opacity-85 disabled:opacity-50">
          Alles sichern
        </button>
        <button type="button" disabled={!prepared?.json || busy} onClick={() => void save('download')} className="mt-1 flex min-h-12 w-full items-center justify-center font-bold disabled:opacity-50">
          Nur aufs Handy laden
        </button>
      </footer>
    </div>
  );
}

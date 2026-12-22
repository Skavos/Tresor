import type { Box } from '../core/backup';

const STATUS: Record<Box['status'], string> = {
  open: 'Noch nicht gesichert',
  saved: 'Gesichert',
  missing: 'Hier nicht benutzt',
  outdated: 'Bitte in der App sichern',
  error: 'Nicht lesbar',
};

/** One compartment. The door carries no text: it may stand open. */
export function Locker({ box, number, isNew, delay }: { box: Box; number: number; isNew: boolean; delay: number }) {
  const { app, status, summary } = box;
  const open = status === 'open';
  const empty = status === 'missing';
  return (
    <li className="flex flex-col">
      <div className="relative aspect-[5/4] overflow-hidden rounded-[3px] border-2 border-edge bg-hole" aria-hidden>
        {/* What lies inside: a sheet, one per app */}
        {!empty && <span className="absolute inset-x-[34%] bottom-0 top-[38%] rounded-t-[2px] bg-door opacity-80" />}
        {empty ? (
          <span className="absolute inset-0 bg-[repeating-linear-gradient(135deg,transparent_0_9px,var(--edge)_9px_10px)] opacity-45" />
        ) : (
          <div className="door absolute -bottom-px -right-px left-0 top-0 bg-door" data-open={open} style={{ transitionDelay: `${delay}ms` }}>
            <span className="absolute left-3 top-1 font-stencil text-[2.5rem] leading-[1.2] text-ink">{number}</span>
            <svg viewBox="0 0 40 40" className="absolute bottom-3 right-3 size-11">
              <circle cx="20" cy="20" r="18" fill="var(--brass)" stroke="var(--edge)" strokeWidth="1.5" />
              <g className="key">
                <rect x="17" y="8" width="6" height="24" rx="3" fill="#14212a" />
              </g>
            </svg>
            {[['left-1.5', 'bottom-1.5'], ['right-1.5', 'top-1.5']].map((p) => (
              <span key={p[0]} className={`absolute size-1.5 rounded-full bg-edge ${p.join(' ')}`} />
            ))}
          </div>
        )}
      </div>
      <h2 className="mt-2 text-lg font-bold leading-tight">{app.name}</h2>
      {summary && <p className="text-[0.9375rem] leading-snug text-muted tabular-nums">{summary}</p>}
      <p className={`text-[0.9375rem] leading-snug ${open ? 'font-bold' : 'text-muted'}`}>{open && isNew ? 'Neues seit der letzten' : STATUS[status]}</p>
    </li>
  );
}

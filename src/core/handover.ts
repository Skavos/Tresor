import { fileDay } from './backup';

export type Outcome = 'shared' | 'downloaded' | 'cancelled';

function download(json: string, name: string): void {
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/**
 * To the share sheet (Drive, Nextcloud …), because a backup on the same phone does not survive
 * losing it. Shared as .txt: browsers only allow some file types there, text is one of them.
 */
export async function handOver(json: string, at: Date, how: 'share' | 'download'): Promise<Outcome> {
  const name = `tresor-${fileDay(at)}`;
  if (how === 'share') {
    const files = [new File([json], `${name}.txt`, { type: 'text/plain' })];
    if (navigator.canShare?.({ files })) {
      try {
        await navigator.share({ files });
        return 'shared';
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled';
      }
    }
  }
  download(json, `${name}.json`);
  return 'downloaded';
}

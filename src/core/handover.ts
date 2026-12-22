import { fileDay } from './backup';

/**
 * One way out only: the file is downloaded and the browser asks where to put it. The share sheet
 * did not open on the phone this is made for, so two buttons did the same thing.
 */
export function download(json: string, at: Date): void {
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `tresor-${fileDay(at)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

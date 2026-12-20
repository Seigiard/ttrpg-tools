import { artworkMimeType } from './artwork-formats';
import { trim, type TrimRequest, type TrimResult } from './trim';
import type { PreparedArtwork } from './types';

type NormalizedArtwork = { artwork: PreparedArtwork; warning?: string };

export function createArtworkNormalizer() {
  const cache = new WeakMap<PreparedArtwork, Promise<NormalizedArtwork>>();
  // A batch holds at most one full-resolution bitmap, canvas and pixel buffer.
  let trimQueue: Promise<void> = Promise.resolve();

  // Failures return the original and leave the cache so a later call can retry.
  return function normalizeArtwork(original: PreparedArtwork): Promise<NormalizedArtwork> {
    let pending = cache.get(original);

    if (!pending) {
      pending = trimQueue
        .then(() => trimArtwork(original))
        .catch((err) => {
          console.error(err);
          cache.delete(original);

          return {
            artwork: original,
            warning: 'Не удалось обрезать изображение. Будет напечатан оригинал.',
          };
        });
      trimQueue = pending.then(() => {});
      cache.set(original, pending);
    }

    return pending;
  };
}

async function trimArtwork(original: PreparedArtwork): Promise<NormalizedArtwork> {
  const notFound = {
    artwork: original,
    warning: 'Не удалось определить границы фигурки. Будет напечатан оригинал.',
  };

  const blob = new Blob([original.bytes.slice()], {
    type: artworkMimeType(original.format),
  });

  const request = { blob, width: original.width, height: original.height };
  const result = await runTrim(request);

  if (result === 'empty') return notFound;

  return { artwork: result === 'unchanged' ? original : result };
}

async function runTrim(request: TrimRequest): Promise<TrimResult> {
  // Avoid starting a worker for small tokens. The queue bounds concurrent bitmap memory.
  if (
    request.width * request.height >= 1_000_000 &&
    typeof Worker !== 'undefined' &&
    typeof OffscreenCanvas !== 'undefined'
  ) {
    try {
      const worker = new Worker(new URL('./trim.worker.ts', import.meta.url), { type: 'module' });

      try {
        return await new Promise<TrimResult>((resolve, reject) => {
          worker.addEventListener('message', (event: MessageEvent<TrimResult | null>) => {
            if (event.data === null) reject(new Error('Worker could not trim artwork'));
            else resolve(event.data);
          });

          worker.addEventListener('error', reject);
          worker.addEventListener('messageerror', reject);
          worker.postMessage(request, []);
        });
      } finally {
        worker.terminate();
      }
    } catch {
      // Worker scripts can be blocked even when OffscreenCanvas is available.
    }
  }

  return trim(request, document.createElement('canvas'));
}

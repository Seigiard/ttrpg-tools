import { trim, type TrimRequest } from './trim';

self.addEventListener('message', async (event: MessageEvent<TrimRequest>) => {
  try {
    const result = await trim(event.data, new OffscreenCanvas(1, 1));
    self.postMessage(result, {
      transfer: result === 'empty' || result === 'unchanged' ? [] : [result.bytes.buffer],
    });
  } catch {
    self.postMessage(null, { transfer: [] });
  }
});

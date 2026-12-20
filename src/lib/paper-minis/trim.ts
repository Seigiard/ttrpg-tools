import { findFigureBounds } from './figure-bounds';
import { canvasToPngBytes } from './canvas';
import type { PreparedArtwork } from './types';

export type TrimRequest = { blob: Blob; width: number; height: number };

export type TrimResult = 'empty' | 'unchanged' | PreparedArtwork;

export async function trim(
  { blob, width, height }: TrimRequest,
  canvas: HTMLCanvasElement | OffscreenCanvas,
): Promise<TrimResult> {
  const bitmap = await createImageBitmap(blob, { imageOrientation: 'none' });

  try {
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (!ctx) throw new Error('Could not get 2D canvas context');
    ctx.drawImage(bitmap, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const bounds = findFigureBounds(pixels.data, canvas.width, canvas.height);

    if (!bounds) return 'empty';

    if (bounds.x === 0 && bounds.y === 0 && bounds.width === width && bounds.height === height) {
      return 'unchanged';
    }

    canvas.width = bounds.width;
    canvas.height = bounds.height;
    ctx.drawImage(
      bitmap,
      bounds.x,
      bounds.y,
      bounds.width,
      bounds.height,
      0,
      0,
      bounds.width,
      bounds.height,
    );

    // PNG avoids another lossy compression pass for trimmed JPEGs. This can
    // increase PDF size; disabling normalization restores the original bytes.
    const bytes =
      'convertToBlob' in canvas
        ? new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer())
        : await canvasToPngBytes(canvas);

    return { bytes, format: 'png', width: bounds.width, height: bounds.height };
  } finally {
    bitmap.close();
    canvas.width = canvas.height = 0;
  }
}

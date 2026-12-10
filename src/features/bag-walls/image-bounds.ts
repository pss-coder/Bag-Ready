export type Bounds = { x: number; y: number; width: number; height: number };

/**
 * Smallest rectangle containing pixels whose alpha exceeds `threshold`.
 * `rgba` is ImageData.data (4 bytes per pixel). Returns null for a fully transparent image.
 */
export function findOpaqueBounds(rgba: ArrayLike<number>, width: number, height: number, threshold = 24): Bounds | null {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (rgba[(y * width + x) * 4 + 3] > threshold) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;
  return { x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1 };
}

/** Scale (width, height) down to fit within `max` on the longest side, never up. */
export function fitWithin(width: number, height: number, max: number) {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** Pad bounds by a fraction of their size, clamped to the image. */
export function padBounds(bounds: Bounds, imageWidth: number, imageHeight: number, fraction = 0.04): Bounds {
  const pad = Math.round(Math.max(bounds.width, bounds.height) * fraction);
  const x = Math.max(0, bounds.x - pad);
  const y = Math.max(0, bounds.y - pad);
  return {
    x,
    y,
    width: Math.min(imageWidth, bounds.x + bounds.width + pad) - x,
    height: Math.min(imageHeight, bounds.y + bounds.height + pad) - y,
  };
}

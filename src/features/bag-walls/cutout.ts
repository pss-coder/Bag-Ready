"use client";

import { findOpaqueBounds, fitWithin, padBounds } from "./image-bounds";

/**
 * In-browser bag sticker maker using @imgly/background-removal (AGPL-3.0, ONNX in WebAssembly).
 * The original photo never leaves the device: only the finished sticker PNG
 * (cut-out bag + white die-cut border on transparency) is ever stored.
 */

// "isnet_quint8" is the small quantised model: much lighter first download on phones,
// with near-identical results to fp16 on real bag photos.
const cutoutConfig = { model: "isnet_quint8", output: { format: "image/png" } } as const;
const inputMaxSide = 1280;
const outputMaxSide = 640;
/** White die-cut border, as a fraction of the sticker's longest side. */
const borderFraction = 0.035;

export type CutoutProgress = { stage: "downloading" | "cutting"; fraction: number };

let modulePromise: Promise<typeof import("@imgly/background-removal")> | null = null;
function loadModule() {
  modulePromise ??= import("@imgly/background-removal");
  return modulePromise;
}

/** Warm the model cache in the background so the first snap is fast. */
export function preloadCutoutModel() {
  void loadModule()
    .then((mod) => mod.preload(cutoutConfig))
    .catch(() => {
      // Preload is best-effort; removeBackground will retry.
    });
}

async function loadBitmap(source: Blob) {
  return createImageBitmap(source, { imageOrientation: "from-image" });
}

function canvas(width: number, height: number) {
  const element = document.createElement("canvas");
  element.width = width;
  element.height = height;
  const context = element.getContext("2d");
  if (!context) throw new Error("Canvas is not supported");
  return { element, context };
}

function toPng(element: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    element.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not encode image"))), "image/png"),
  );
}

/** Downscale big phone photos before inference: faster and plenty for a pin. */
async function prepareInput(photo: Blob): Promise<Blob> {
  const bitmap = await loadBitmap(photo);
  const size = fitWithin(bitmap.width, bitmap.height, inputMaxSide);
  const { element, context } = canvas(size.width, size.height);
  context.drawImage(bitmap, 0, 0, size.width, size.height);
  bitmap.close();
  return toPng(element);
}

/** Trim transparent margins and fit within outputMaxSide. */
async function trimTransparent(cutout: Blob): Promise<HTMLCanvasElement> {
  const bitmap = await loadBitmap(cutout);
  const source = canvas(bitmap.width, bitmap.height);
  source.context.drawImage(bitmap, 0, 0);
  bitmap.close();
  const { data } = source.context.getImageData(0, 0, source.element.width, source.element.height);
  const found = findOpaqueBounds(data, source.element.width, source.element.height);
  if (!found) throw new Error("No bag found in the photo");
  const bounds = padBounds(found, source.element.width, source.element.height, 0);
  const size = fitWithin(bounds.width, bounds.height, outputMaxSide);
  const out = canvas(size.width, size.height);
  out.context.drawImage(source.element, bounds.x, bounds.y, bounds.width, bounds.height, 0, 0, size.width, size.height);
  return out.element;
}

/**
 * Bake a white die-cut border around the bag: stamp a white silhouette in a ring
 * of offsets underneath the cut-out. The result is the sticker exactly as shown.
 */
function bakeSticker(bag: HTMLCanvasElement): HTMLCanvasElement {
  const border = Math.max(6, Math.round(Math.max(bag.width, bag.height) * borderFraction));
  const silhouette = canvas(bag.width, bag.height);
  silhouette.context.drawImage(bag, 0, 0);
  silhouette.context.globalCompositeOperation = "source-in";
  silhouette.context.fillStyle = "#ffffff";
  silhouette.context.fillRect(0, 0, bag.width, bag.height);

  const sticker = canvas(bag.width + border * 2, bag.height + border * 2);
  const steps = 32;
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    sticker.context.drawImage(silhouette.element, border + Math.cos(angle) * border, border + Math.sin(angle) * border);
  }
  // Fill any pinholes inside the outline.
  sticker.context.drawImage(silhouette.element, border, border);
  sticker.context.drawImage(bag, border, border);
  return sticker.element;
}

/** Photo in, finished sticker PNG out (bag + white border, transparent background). */
export async function makeBagSticker(photo: Blob, onProgress?: (progress: CutoutProgress) => void): Promise<Blob> {
  const [mod, input] = await Promise.all([loadModule(), prepareInput(photo)]);
  const cutout = await mod.removeBackground(input, {
    ...cutoutConfig,
    progress: (key, current, total) => {
      const fraction = total ? current / total : 0;
      onProgress?.({ stage: key.startsWith("fetch") ? "downloading" : "cutting", fraction });
    },
  });
  return toPng(bakeSticker(await trimTransparent(cutout)));
}

/**
 * Fallback when the bag can't be cut out: the whole photo becomes a rounded
 * photo sticker with the same white border, still saved as a single PNG.
 */
export async function makePhotoSticker(photo: Blob): Promise<Blob> {
  const bitmap = await loadBitmap(photo);
  const size = fitWithin(bitmap.width, bitmap.height, outputMaxSide);
  const border = Math.max(6, Math.round(Math.max(size.width, size.height) * borderFraction));
  const radius = Math.round(Math.min(size.width, size.height) * 0.08);
  const sticker = canvas(size.width + border * 2, size.height + border * 2);
  const { context } = sticker;
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.roundRect(0, 0, sticker.element.width, sticker.element.height, radius + border);
  context.fill();
  context.save();
  context.beginPath();
  context.roundRect(border, border, size.width, size.height, radius);
  context.clip();
  context.drawImage(bitmap, border, border, size.width, size.height);
  context.restore();
  bitmap.close();
  return toPng(sticker.element);
}

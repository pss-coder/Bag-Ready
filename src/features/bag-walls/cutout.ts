"use client";

import { findOpaqueBounds, fitWithin, padBounds } from "./image-bounds";

/**
 * In-browser bag cut-out using @imgly/background-removal (AGPL-3.0, ONNX in WebAssembly).
 * The photo never leaves the device for this step; only the model files are fetched (once, then cached).
 */

// "isnet_quint8" is the small quantised model: much lighter first download on phones,
// with near-identical results to fp16 on real bag photos.
const cutoutConfig = { model: "isnet_quint8", output: { format: "image/png" } } as const;
const inputMaxSide = 1280;
const outputMaxSide = 768;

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
async function trimTransparent(cutout: Blob): Promise<Blob> {
  const bitmap = await loadBitmap(cutout);
  const source = canvas(bitmap.width, bitmap.height);
  source.context.drawImage(bitmap, 0, 0);
  bitmap.close();
  const { data } = source.context.getImageData(0, 0, source.element.width, source.element.height);
  const found = findOpaqueBounds(data, source.element.width, source.element.height);
  if (!found) throw new Error("No bag found in the photo");
  const bounds = padBounds(found, source.element.width, source.element.height);
  const size = fitWithin(bounds.width, bounds.height, outputMaxSide);
  const out = canvas(size.width, size.height);
  out.context.drawImage(source.element, bounds.x, bounds.y, bounds.width, bounds.height, 0, 0, size.width, size.height);
  return toPng(out.element);
}

/** Photo in, transparent PNG of just the bag out. */
export async function cutOutBag(photo: Blob, onProgress?: (progress: CutoutProgress) => void): Promise<Blob> {
  const [mod, input] = await Promise.all([loadModule(), prepareInput(photo)]);
  const cutout = await mod.removeBackground(input, {
    ...cutoutConfig,
    progress: (key, current, total) => {
      const fraction = total ? current / total : 0;
      onProgress?.({ stage: key.startsWith("fetch") ? "downloading" : "cutting", fraction });
    },
  });
  return trimTransparent(cutout);
}

/** Fallback when the cut-out fails: square-ish crop of the original photo. */
export async function squareCrop(photo: Blob): Promise<Blob> {
  const bitmap = await loadBitmap(photo);
  const side = Math.min(bitmap.width, bitmap.height);
  const size = Math.min(side, outputMaxSide);
  const { element, context } = canvas(size, size);
  context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, size, size);
  bitmap.close();
  return toPng(element);
}

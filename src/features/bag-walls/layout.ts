import { bagOccasions, type Bag, type BagPosition } from "./types";

/** Fridge board aspect (width / height). Positions are normalised to this board. */
export const boardAspect = 3 / 4;

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** A gentle hand-placed tilt for a freshly dropped magnet. */
export function restingTilt(seed = Math.random()) {
  return Math.round((seed * 8 - 4) * 10) / 10;
}

/** Keep a pin's centre far enough from the edges that the whole pin stays on the fridge. */
export function clampToBoard(x: number, y: number, pinWidth = 0.26) {
  const halfW = pinWidth / 2;
  // Pin (plus caption) height as a fraction of board height.
  const halfH = (pinWidth * 1.35 * boardAspect) / 2;
  return { posX: clamp(x, halfW, 1 - halfW), posY: clamp(y, halfH, 1 - halfH) };
}

/**
 * Pick the open spot closest to the top-centre for a new bag.
 * Candidates sit on a 4×6 grid; the first one clear of every existing bag wins.
 */
export function findFreeSpot(bags: Pick<Bag, "posX" | "posY">[], seed = Math.random()): BagPosition {
  const columns = [0.16, 0.39, 0.61, 0.84];
  const rows = [0.13, 0.29, 0.45, 0.61, 0.77, 0.9];
  const candidates = rows.flatMap((y) => columns.map((x) => ({ x, y })));
  candidates.sort((a, b) => a.y - b.y || Math.abs(a.x - 0.5) - Math.abs(b.x - 0.5));
  const clear = candidates.find(({ x, y }) =>
    bags.every((bag) => Math.hypot(bag.posX - x, (bag.posY - y) / boardAspect) > 0.2),
  );
  const spot = clear ?? { x: 0.3 + seed * 0.4, y: 0.15 + seed * 0.1 };
  return { ...clampToBoard(spot.x, spot.y), rotation: restingTilt(seed) };
}

/** "Tidy up": arrange bags in rows grouped by occasion, Work first. */
export function tidyLayout(bags: Bag[]): Map<string, BagPosition> {
  const ordered = [...bags].sort(
    (a, b) => bagOccasions.indexOf(a.occasion) - bagOccasions.indexOf(b.occasion) || a.createdAt.localeCompare(b.createdAt),
  );
  const columns = 3;
  const rowHeight = Math.min(0.2, 0.84 / Math.max(1, Math.ceil(ordered.length / columns)));
  const positions = new Map<string, BagPosition>();
  ordered.forEach((bag, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const x = 0.2 + column * 0.3;
    const y = 0.13 + row * rowHeight;
    positions.set(bag.id, { ...clampToBoard(x, y), rotation: restingTilt(((index * 37) % 10) / 10) });
  });
  return positions;
}

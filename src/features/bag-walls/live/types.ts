import type { BagPosition } from "../types";

/** Someone currently looking at the wall (Supabase Presence). */
export type LivePeer = {
  userId: string;
  displayName: string;
  color: string;
};

/** A remote pointer on the fridge, normalised 0–1. */
export type LiveCursor = {
  userId: string;
  x: number;
  y: number;
};

/** A bag being dragged right now by someone else (Supabase Broadcast). */
export type LiveDrag = BagPosition & {
  bagId: string;
  userId: string;
  displayName: string;
  color: string;
};

export type LiveHandlers = {
  onPeers: (peers: LivePeer[]) => void;
  onCursor: (cursor: LiveCursor | { userId: string; gone: true }) => void;
  onDrag: (drag: LiveDrag) => void;
  onDragEnd: (bagId: string, userId: string) => void;
  /** Rows changed in the database (bags, items, members). */
  onDataChange: () => void;
};

export type LiveSession = {
  sendCursor: (x: number, y: number) => void;
  hideCursor: () => void;
  sendDrag: (drag: LiveDrag) => void;
  sendDragEnd: (bagId: string) => void;
  leave: () => void;
};

const peerColors = ["#ff3b30", "#ff9500", "#34c759", "#00c7be", "#007aff", "#5856d6", "#af52de", "#ff2d55"];

export function colorForUser(userId: string) {
  let hash = 0;
  for (const char of userId) hash = (hash * 33 + char.charCodeAt(0)) >>> 0;
  return peerColors[hash % peerColors.length];
}

/** Drop events beyond ~30 per second; always deliver the latest one. */
export function throttle<T extends unknown[]>(fn: (...args: T) => void, intervalMs = 33) {
  let last = 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: T | null = null;
  return (...args: T) => {
    const now = Date.now();
    pending = args;
    if (now - last >= intervalMs) {
      last = now;
      fn(...args);
      pending = null;
    } else if (!timer) {
      timer = setTimeout(() => {
        timer = null;
        last = Date.now();
        if (pending) fn(...pending);
        pending = null;
      }, intervalMs - (now - last));
    }
  };
}

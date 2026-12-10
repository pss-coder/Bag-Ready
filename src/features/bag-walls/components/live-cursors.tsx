"use client";

import { useEffect, useState } from "react";
import type { LiveCursor, LivePeer } from "../live/types";

const idleMs = 3000;

/** Other people's pointers on the fridge, Figma-style. Fades out after 3 s of stillness. */
type StampedCursor = LiveCursor & { at: number };

export function LiveCursors({ cursors, peers }: { cursors: Record<string, StampedCursor>; peers: LivePeer[] }) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const visible = Object.values(cursors).flatMap((cursor) => {
    if (now - cursor.at > idleMs) return [];
    const peer = peers.find((p) => p.userId === cursor.userId);
    return peer ? [{ cursor, peer }] : [];
  });

  return (
    <div className="pointer-events-none absolute inset-0 z-[20000] overflow-hidden" aria-hidden>
      {visible.map(({ cursor, peer }) => (
        <div
          key={peer.userId}
          className="absolute top-0 left-0 transition-transform duration-75 ease-linear"
          style={{ transform: `translate(${cursor.x * 100}cqw, ${cursor.y * 100}cqh)` }}
        >
          <svg width="20" height="22" viewBox="0 0 20 22" className="drop-shadow">
            <path d="M2 2 L18 10 L10 12 L7 20 Z" fill={peer.color} stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
          <span
            className="absolute top-4 left-4 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-white shadow"
            style={{ backgroundColor: peer.color }}
          >
            {peer.displayName}
          </span>
        </div>
      ))}
    </div>
  );
}

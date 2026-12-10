"use client";

import { type PointerEvent, useRef } from "react";
import type { LiveCursor, LiveDrag, LivePeer } from "../live/types";
import type { Bag, BagOccasion, BagPosition } from "../types";
import { DraggableMagnet } from "./draggable-magnet";
import { LiveCursors } from "./live-cursors";

type FridgeCanvasProps = {
  bags: Bag[];
  freshIds: Set<string>;
  filter: BagOccasion | "all";
  peers: LivePeer[];
  cursors: Record<string, LiveCursor & { at: number }>;
  remoteDrags: Record<string, LiveDrag>;
  onOpen: (bagId: string) => void;
  onDrag: (bagId: string, position: BagPosition) => void;
  onDrop: (bagId: string, position: BagPosition) => void;
  onCursor: (x: number, y: number) => void;
  onCursorLeave: () => void;
};

/** The shared fridge door: a fixed-aspect board where every magnet has a free position. */
export function FridgeCanvas({ bags, freshIds, filter, peers, cursors, remoteDrags, onOpen, onDrag, onDrop, onCursor, onCursorLeave }: FridgeCanvasProps) {
  const boardRef = useRef<HTMLDivElement>(null);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    // Share mouse/pen cursors; touch "cursors" only exist while dragging a magnet.
    if (event.pointerType === "touch" || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    onCursor((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
  }

  return (
    <div
      ref={boardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={onCursorLeave}
      className="relative mx-auto aspect-[3/4] w-full max-w-3xl [container-type:size]"
      aria-label="Fridge door. Drag magnets to rearrange them."
    >
      {/* Subtle door panel so the movable area reads clearly */}
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[28px] border border-white/60 shadow-[inset_0_1px_0_rgb(255_255_255/0.7),inset_0_-12px_30px_rgb(0_0_0/0.05)] dark:border-white/5" />
      {bags.map((bag) => (
        <DraggableMagnet
          key={bag.id}
          bag={bag}
          boardRef={boardRef}
          remoteDrag={remoteDrags[bag.id]}
          justStuck={freshIds.has(bag.id)}
          dimmed={filter !== "all" && bag.occasion !== filter}
          onOpen={onOpen}
          onDrag={onDrag}
          onDrop={onDrop}
        />
      ))}
      <LiveCursors cursors={cursors} peers={peers} />
    </div>
  );
}

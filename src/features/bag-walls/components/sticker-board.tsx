"use client";

import { type PointerEvent, useRef } from "react";
import type { LiveCursor, LiveDrag, LivePeer } from "../live/types";
import type { Bag, BagOccasion, BagPosition } from "../types";
import { DraggableSticker } from "./draggable-sticker";
import { LiveCursors } from "./live-cursors";

type StickerBoardProps = {
  bags: Bag[];
  freshIds: Set<string>;
  peelingIds: Set<string>;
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

/** The shared wool board: a fixed-aspect felt panel where every bag sticker has a free position. */
export function StickerBoard({ bags, freshIds, peelingIds, filter, peers, cursors, remoteDrags, onOpen, onDrag, onDrop, onCursor, onCursorLeave }: StickerBoardProps) {
  const boardRef = useRef<HTMLDivElement>(null);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    // Share mouse/pen cursors; touch "cursors" only exist while dragging a sticker.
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
      aria-label="Wool board. Drag stickers to rearrange them."
    >
      {/* Raised felt panel with a stitched edge marks the stickable area */}
      <div aria-hidden className="felt felt-panel pointer-events-none absolute inset-0 rounded-[26px] [background-attachment:local]" />
      {bags.map((bag) => (
        <DraggableSticker
          key={bag.id}
          bag={bag}
          boardRef={boardRef}
          remoteDrag={remoteDrags[bag.id]}
          justStuck={freshIds.has(bag.id)}
          peelingOff={peelingIds.has(bag.id)}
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

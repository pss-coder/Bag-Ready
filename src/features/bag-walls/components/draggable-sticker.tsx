"use client";

import { type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { clampToBoard, restingTilt } from "../layout";
import type { LiveDrag } from "../live/types";
import type { Bag, BagPosition } from "../types";
import { playPeel, playRustle, playStick } from "../sticker-sounds";
import { StickerFace } from "./sticker-face";

const tapSlop = 6;
const nudge = 0.02;

type DraggableStickerProps = {
  bag: Bag;
  boardRef: RefObject<HTMLDivElement | null>;
  remoteDrag?: LiveDrag;
  justStuck?: boolean;
  peelingOff?: boolean;
  dimmed?: boolean;
  onOpen: (bagId: string) => void;
  onDrag: (bagId: string, position: BagPosition) => void;
  onDrop: (bagId: string, position: BagPosition) => void;
};

type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  /** Offset from the pointer to the pin centre, normalised. */
  offsetX: number;
  offsetY: number;
  moved: boolean;
};

/**
 * A bag sticker you can peel up and re-stick anywhere on the shared board.
 * A short press opens the bag; a drag moves it and streams the position live.
 */
export function DraggableSticker({ bag, boardRef, remoteDrag, justStuck, peelingOff, dimmed, onOpen, onDrag, onDrop }: DraggableStickerProps) {
  const drag = useRef<DragState | null>(null);
  const [local, setLocal] = useState<BagPosition | null>(null);

  const remote = !local && remoteDrag ? remoteDrag : null;
  const position = local ?? remote ?? bag;
  const lifted = Boolean(local || remote);

  function pointerToBoard(event: PointerEvent) {
    const rect = boardRef.current!.getBoundingClientRect();
    return { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height };
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || !boardRef.current) return;
    const point = pointerToBoard(event);
    drag.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: bag.posX - point.x,
      offsetY: bag.posY - point.y,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state || state.pointerId !== event.pointerId) return;
    if (!state.moved && Math.hypot(event.clientX - state.startX, event.clientY - state.startY) < tapSlop) return;
    if (!state.moved) playPeel();
    else playRustle();
    state.moved = true;
    const point = pointerToBoard(event);
    const next = { ...clampToBoard(point.x + state.offsetX, point.y + state.offsetY), rotation: 0 };
    setLocal(next);
    onDrag(bag.id, next);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    drag.current = null;
    if (!state || state.pointerId !== event.pointerId) return;
    if (!state.moved) {
      onOpen(bag.id);
      return;
    }
    const final = { posX: local?.posX ?? bag.posX, posY: local?.posY ?? bag.posY, rotation: restingTilt() };
    setLocal(null);
    playStick();
    onDrop(bag.id, final);
  }

  function handlePointerCancel() {
    drag.current = null;
    setLocal(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onOpen(bag.id);
      return;
    }
    const delta: Record<string, [number, number]> = {
      ArrowLeft: [-nudge, 0],
      ArrowRight: [nudge, 0],
      ArrowUp: [0, -nudge],
      ArrowDown: [0, nudge],
    };
    const step = delta[event.key];
    if (!step) return;
    event.preventDefault();
    playStick(0.5);
    onDrop(bag.id, { ...clampToBoard(bag.posX + step[0], bag.posY + step[1]), rotation: bag.rotation });
  }

  const style: CSSProperties = {
    left: `${position.posX * 100}%`,
    top: `${position.posY * 100}%`,
    zIndex: lifted || peelingOff ? 10_000 : bag.z,
    transform: `translate(-50%, -50%) rotate(${position.rotation}deg)`,
    // Smooth out remote updates (~30 Hz); local drags follow the finger exactly.
    transition: local
      ? "transform 120ms ease-out"
      : remote
        ? "left 90ms linear, top 90ms linear, transform 120ms ease-out"
        : "left 260ms cubic-bezier(0.2,0.8,0.2,1), top 260ms cubic-bezier(0.2,0.8,0.2,1), transform 260ms cubic-bezier(0.34,1.56,0.64,1), opacity 200ms",
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${bag.name}, ${bag.ownerName}'s ${bag.occasion} bag. Press Enter to open, arrow keys to move.`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onKeyDown={handleKeyDown}
      style={style}
      className={cn(
        "absolute w-[28%] cursor-grab touch-none select-none outline-none md:w-[22%]",
        "rounded-[18px] focus-visible:ring-4 focus-visible:ring-ring",
        local && "cursor-grabbing",
        dimmed && "opacity-30 saturate-50",
        peelingOff && "pointer-events-none",
      )}
    >
      <div className={cn("relative", justStuck && "animate-stick", peelingOff && "animate-peel-off [transform-origin:20%_100%]")}>
        <StickerFace bag={bag} lifted={lifted || peelingOff} />
        {remote && (
          <>
            <span className="pointer-events-none absolute -inset-1.5 rounded-[18px] border-2" style={{ borderColor: remote.color }} />
            <span
              className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap text-white shadow"
              style={{ backgroundColor: remote.color }}
            >
              {remote.displayName} is moving this
            </span>
          </>
        )}
      </div>
    </div>
  );
}

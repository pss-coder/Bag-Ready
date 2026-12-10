"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { magnetStyles } from "../magnet-styles";
import type { PackingKit } from "../types";

type BagMagnetProps = {
  kit: PackingKit;
  justStuck?: boolean;
  onOpen: (kitId: string) => void;
};

export function BagMagnet({ kit, justStuck = false, onOpen }: BagMagnetProps) {
  const style = magnetStyles[kit.magnetColor];
  const packed = kit.items.filter((item) => item.packed).length;
  const total = kit.items.length;
  const progress = total ? packed / total : 0;
  const ready = total > 0 && packed === total;

  return (
    <button
      type="button"
      onClick={() => onOpen(kit.id)}
      aria-label={`${kit.name}, ${kit.travelOccasion}, ${packed} of ${total} packed`}
      style={{ "--tilt": `${kit.tilt}deg`, transform: `rotate(${kit.tilt}deg)` } as CSSProperties}
      className={cn(
        "group relative flex w-full flex-col rounded-[14px] bg-card p-2 pb-3 text-left",
        "shadow-[0_1px_2px_rgb(0_0_0/0.08),0_8px_20px_-6px_rgb(0_0_0/0.25)]",
        "transition-[transform,box-shadow] duration-200 ease-out outline-none",
        "hover:!rotate-0 hover:-translate-y-1 hover:shadow-[0_2px_4px_rgb(0_0_0/0.08),0_16px_28px_-8px_rgb(0_0_0/0.3)]",
        "active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-ring",
        justStuck && "animate-stick",
      )}
    >
      <span
        aria-hidden
        className={cn("magnet-pin absolute -top-2 left-1/2 z-10 size-5 -translate-x-1/2 rounded-full", style.pin)}
      />
      <span
        aria-hidden
        className={cn("grid aspect-[4/3] place-items-center rounded-[10px] text-5xl sm:text-6xl", style.card)}
      >
        <span className="drop-shadow-[0_4px_4px_rgb(0_0_0/0.12)] transition-transform group-hover:scale-110">
          {kit.emoji}
        </span>
      </span>
      <span className="mt-2.5 line-clamp-2 px-1 text-subhead font-semibold leading-tight tracking-tight text-card-foreground">
        {kit.name}
      </span>
      <span className="mt-0.5 px-1 text-caption text-muted-foreground">{kit.travelOccasion}</span>
      <span className="mt-2 flex items-center gap-2 px-1">
        <span className="h-1 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden>
          <span
            className={cn("block h-full rounded-full transition-[width] duration-300", ready ? "bg-success" : "bg-primary")}
            style={{ width: `${progress * 100}%` }}
          />
        </span>
        <span className={cn("text-caption font-medium tabular-nums", ready ? "text-success" : "text-muted-foreground")}>
          {ready ? "Ready" : `${packed}/${total}`}
        </span>
      </span>
    </button>
  );
}

"use client";

import { Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Bag } from "../types";
import { EnamelPin } from "./enamel-pin";
import { MemberAvatar } from "./member-avatar";

type BagPinMagnetProps = {
  bag: Bag;
  justStuck?: boolean;
  onOpen: (bagId: string) => void;
};

/** A bag's enamel pin stuck on the fridge, with its owner and packing progress. */
export function BagPinMagnet({ bag, justStuck = false, onOpen }: BagPinMagnetProps) {
  const packed = bag.items.filter((item) => item.packed).length;
  const total = bag.items.length;
  const ready = total > 0 && packed === total;

  return (
    <button
      type="button"
      onClick={() => onOpen(bag.id)}
      aria-label={`${bag.name}, ${bag.ownerName}'s ${bag.occasion} bag, ${packed} of ${total} packed`}
      className={cn(
        "group flex w-full flex-col items-center rounded-[18px] p-1.5 text-center outline-none transition-transform active:scale-[0.96] focus-visible:ring-4 focus-visible:ring-ring",
        justStuck && "animate-stick",
      )}
    >
      <div className="w-full max-w-[168px] transition-transform duration-300 group-hover:-translate-y-1">
        <EnamelPin
          occasion={bag.occasion}
          enamelColor={bag.enamelColor}
          photoUrl={bag.photoUrl}
          emoji={bag.emoji}
          motion="sway"
        />
      </div>
      <span className="mt-2 line-clamp-1 text-subhead font-semibold tracking-tight">{bag.name}</span>
      <span className="mt-1 flex items-center gap-1.5 text-caption text-muted-foreground">
        {bag.occasion === "family" ? <Users className="size-3.5" aria-hidden /> : <MemberAvatar name={bag.ownerName} className="size-5" />}
        <span className="line-clamp-1">{bag.occasion === "family" ? "Everyone" : bag.ownerName}</span>
        <span aria-hidden>·</span>
        <span className={cn("font-medium tabular-nums", ready && "text-success")}>{ready ? "Ready" : `${packed}/${total}`}</span>
      </span>
    </button>
  );
}

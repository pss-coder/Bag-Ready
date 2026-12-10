import { Users } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Bag } from "../types";
import { EnamelPin } from "./enamel-pin";
import { MemberAvatar } from "./member-avatar";

type MagnetFaceProps = {
  bag: Bag;
  /** Pins sway gently at rest; they hold still while being dragged. */
  still?: boolean;
};

/** A bag's enamel pin with its caption: name, owner and packing progress. */
export function MagnetFace({ bag, still = false }: MagnetFaceProps) {
  const packed = bag.items.filter((item) => item.packed).length;
  const total = bag.items.length;
  const ready = total > 0 && packed === total;

  return (
    <div className="flex w-full flex-col items-center text-center">
      <EnamelPin
        occasion={bag.occasion}
        enamelColor={bag.enamelColor}
        photoUrl={bag.photoUrl}
        emoji={bag.emoji}
        motion={still ? "none" : "sway"}
        className="w-full"
      />
      <span className="mt-1 max-w-full truncate rounded-full bg-card/85 px-2 py-0.5 text-[clamp(10px,2.6vw,14px)] font-semibold tracking-tight shadow-sm backdrop-blur">
        {bag.name}
      </span>
      <span className="mt-0.5 flex max-w-full items-center gap-1 text-[clamp(9px,2.2vw,12px)] text-muted-foreground">
        {bag.occasion === "family" ? (
          <Users className="size-3 shrink-0" aria-hidden />
        ) : (
          <MemberAvatar name={bag.ownerName} className="size-4 shrink-0 [&_*]:text-[8px]" />
        )}
        <span className="truncate">{bag.occasion === "family" ? "Everyone" : bag.ownerName}</span>
        <span aria-hidden>·</span>
        <span className={cn("font-medium tabular-nums", ready && "text-success")}>{ready ? "Ready" : `${packed}/${total}`}</span>
      </span>
    </div>
  );
}

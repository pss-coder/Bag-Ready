import { Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { occasionMeta } from "../occasions";
import type { Bag } from "../types";
import { BagSticker } from "./bag-sticker";
import { MemberAvatar } from "./member-avatar";

type StickerFaceProps = {
  bag: Bag;
  lifted?: boolean;
};

/** A bag sticker on the board with a little paper tag: name, owner, packing progress. */
export function StickerFace({ bag, lifted = false }: StickerFaceProps) {
  const packed = bag.items.filter((item) => item.packed).length;
  const total = bag.items.length;
  const ready = total > 0 && packed === total;

  return (
    <div className="flex w-full flex-col items-center text-center">
      <BagSticker photoUrl={bag.photoUrl} emoji={bag.emoji} lifted={lifted} className="w-full" alt={bag.name} />
      <span
        className={cn(
          "-mt-1 flex max-w-full flex-col items-center rounded-[6px] bg-[#fffdf7] px-2 py-1 shadow-[0_1px_2px_rgb(40_28_10/0.25)] transition-opacity",
          lifted && "opacity-0",
        )}
      >
        <span className="max-w-full truncate text-[clamp(10px,2.6vw,14px)] font-semibold tracking-tight text-[#2b2622]">
          {occasionMeta[bag.occasion].emoji} {bag.name}
        </span>
        <span className="flex max-w-full items-center gap-1 text-[clamp(9px,2.2vw,12px)] text-[#7a7068]">
          {bag.occasion === "family" ? (
            <Users className="size-3 shrink-0" aria-hidden />
          ) : (
            <MemberAvatar name={bag.ownerName} className="size-4 shrink-0 [&_*]:text-[8px]" />
          )}
          <span className="truncate">{bag.occasion === "family" ? "Everyone" : bag.ownerName}</span>
          <span aria-hidden>·</span>
          <span className={cn("font-medium tabular-nums", ready && "text-[#248a3d]")}>{ready ? "Ready" : `${packed}/${total}`}</span>
        </span>
      </span>
    </div>
  );
}

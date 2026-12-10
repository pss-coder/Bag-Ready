import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

type BagStickerProps = {
  photoUrl: string | null;
  emoji: string;
  /** Peeled up off the board: bigger shadow, slight curl, glossier. */
  lifted?: boolean;
  className?: string;
  alt?: string;
};

/**
 * The bag itself as a die-cut vinyl sticker. The stored PNG already includes the
 * white border, so this only adds the shadow it casts on the felt and a sheen
 * masked to the sticker's own shape.
 */
export function BagSticker({ photoUrl, emoji, lifted = false, className, alt = "" }: BagStickerProps) {
  const mask: CSSProperties | undefined = photoUrl
    ? {
        maskImage: `url("${photoUrl}")`,
        WebkitMaskImage: `url("${photoUrl}")`,
        maskSize: "100% 100%",
        WebkitMaskSize: "100% 100%",
      }
    : undefined;

  return (
    <div
      className={cn("relative [perspective:700px]", className)}
    >
      <div
        className={cn(
          "relative transition-[transform,filter] duration-200 ease-out [transform-origin:50%_100%]",
          lifted
            ? "[transform:rotateX(14deg)_scale(1.06)] drop-shadow-[0_22px_14px_rgb(40_28_10/0.35)]"
            : "drop-shadow-[0_2px_1.5px_rgb(40_28_10/0.35)] drop-shadow-[0_6px_8px_rgb(40_28_10/0.18)]",
        )}
      >
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- signed/data URLs, sized by the board
          <img src={photoUrl} alt={alt} draggable={false} className="pointer-events-none block h-auto w-full select-none" />
        ) : (
          <div className="grid aspect-square w-full place-items-center [container-type:inline-size]">
            <span
              className="text-[62cqw] leading-none"
              style={{
                // White die-cut outline around emoji art.
                filter:
                  "drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff)",
              }}
            >
              {emoji}
            </span>
          </div>
        )}
        {/* Vinyl sheen, clipped to the sticker silhouette */}
        {photoUrl && (
          <div
            aria-hidden
            className={cn(
              "pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,transparent_30%,rgb(255_255_255/0.55)_45%,transparent_60%)] bg-[length:250%_100%] mix-blend-soft-light transition-[background-position,opacity] duration-500",
              lifted ? "bg-[position:0%_0] opacity-100" : "bg-[position:100%_0] opacity-60",
            )}
            style={mask}
          />
        )}
      </div>
    </div>
  );
}

import { existsSync } from "node:fs";
import { join } from "node:path";
import { BagSticker } from "@/features/bag-walls/components/bag-sticker";

const demoDir = join(process.cwd(), "public", "demo");
const hasVideo = existsSync(join(demoDir, "bagready-demo.mp4"));
const hasPoster = existsSync(join(demoDir, "poster.jpg"));

/** iPhone-style frame playing the recorded app walkthrough (falls back to a still board). */
export function DemoPhone() {
  return (
    <div className="relative mx-auto w-[min(78vw,300px)]">
      <div className="rounded-[46px] bg-[#1c1c1e] p-[10px] shadow-[0_30px_60px_-20px_rgb(40_28_10/0.55),inset_0_0_0_1.5px_rgb(255_255_255/0.12)]">
        <div className="relative aspect-[390/844] overflow-hidden rounded-[36px] bg-[var(--felt)]">
          {hasVideo ? (
            <video
              className="size-full object-cover"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster={hasPoster ? "/demo/poster.jpg" : undefined}
              aria-label="BagReady demo: snapping a bag, turning it into a sticker and sharing the board"
            >
              <source src="/demo/bagready-demo.webm" type="video/webm" />
              <source src="/demo/bagready-demo.mp4" type="video/mp4" />
            </video>
          ) : (
            <div className="felt grid size-full place-items-center p-8">
              <div className="w-3/4 -rotate-6">
                <BagSticker photoUrl="/demo/my-bag-sticker.png" emoji="🎒" alt="A backpack turned into a sticker" />
              </div>
            </div>
          )}
          {/* Dynamic Island */}
          <div aria-hidden className="absolute top-2.5 left-1/2 h-[22px] w-[86px] -translate-x-1/2 rounded-full bg-black" />
        </div>
      </div>
    </div>
  );
}

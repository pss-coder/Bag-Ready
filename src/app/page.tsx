import type { Metadata } from "next";
import Link from "next/link";
import { Camera, ListChecks, Share2, Sparkles } from "lucide-react";
import { BagSticker } from "@/features/bag-walls/components/bag-sticker";
import { FeltBackground } from "@/features/bag-walls/components/felt-background";
import { occasionMeta } from "@/features/bag-walls/occasions";
import { bagOccasions } from "@/features/bag-walls/types";
import { DemoPhone } from "@/features/marketing/demo-phone";

export const metadata: Metadata = {
  title: "BagReady — Pack in. Stick it. Forget it.",
  description:
    "Your bag pack list for your travels, so you never have to remember it next time. Snap a photo of your bag, add what's inside and build a visual wall of ready-to-go kits.",
};

const steps = [
  {
    icon: Camera,
    title: "Snap your bag",
    body: "Your bag is cut out right on your phone and becomes a sticker. Only the sticker is saved — never the photo.",
  },
  {
    icon: ListChecks,
    title: "Say what's inside",
    body: "Laptop, charger, umbrella. List it once, tick it off every time you head out.",
  },
  {
    icon: Share2,
    title: "Share the board",
    body: "Send the link. Family and friends stick their bags on too and move them around live.",
  },
];

/** Sample board: your bag as a real sticker, the others as emoji stickers. */
const sampleStickers = [
  { photoUrl: "/demo/my-bag-sticker.png", emoji: "🎒", name: "My daily backpack", occasion: "work", progress: "5/6", cell: "col-span-2 row-span-2 -rotate-6 px-[4%]" },
  { photoUrl: null, emoji: "👜", name: "Brunch crossbody", occasion: "outing", progress: "Ready", cell: "rotate-6" },
  { photoUrl: null, emoji: "🧳", name: "Weekend carry-on", occasion: "travel", progress: "2/6", cell: "-rotate-3" },
  { photoUrl: null, emoji: "🧺", name: "Beach day bag", occasion: "family", progress: "3/5", cell: "rotate-3" },
  { photoUrl: null, emoji: "💼", name: "Office tote", occasion: "work", progress: "3/5", cell: "-rotate-2" },
] as const;

function StickerTag({ name, occasion, progress }: { name: string; occasion: keyof typeof occasionMeta; progress: string }) {
  return (
    <span className="-mt-1 flex flex-col items-center rounded-[6px] bg-[#fffdf7] px-2 py-1 shadow-[0_1px_2px_rgb(40_28_10/0.25)]">
      <span className="max-w-full truncate text-[clamp(10px,2.4vw,13px)] font-semibold text-[#2b2622]">
        {occasionMeta[occasion].emoji} {name}
      </span>
      <span className={progress === "Ready" ? "text-[clamp(9px,2vw,11px)] font-medium text-[#248a3d]" : "text-[clamp(9px,2vw,11px)] text-[#7a7068]"}>
        {occasionMeta[occasion].label} · {progress}
      </span>
    </span>
  );
}

function TryButton({ label = "Try BagReady" }: { label?: string }) {
  return (
    <Link
      href="/start"
      className="inline-flex h-[50px] items-center justify-center gap-2 rounded-[14px] bg-primary px-6 text-body font-semibold text-primary-foreground shadow-[0_8px_24px_-6px_rgb(0_122_255/0.55)] transition-opacity active:opacity-60"
    >
      {label}
    </Link>
  );
}

export default function MarketingPage() {
  return (
    <FeltBackground>
      <header className="mx-auto flex h-14 max-w-5xl items-center justify-between px-5 pt-[env(safe-area-inset-top)]">
        <span className="text-body font-bold tracking-tight">🎒 BagReady</span>
        <Link href="/start" className="text-subhead font-semibold text-primary">
          Start a board
        </Link>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-5xl items-center gap-12 px-5 pt-8 pb-16 md:grid-cols-[1.1fr_1fr] md:pt-16">
          <div className="text-center md:text-left">
            <p className="text-footnote font-semibold tracking-[0.2em] text-[#7a6a56] uppercase dark:text-muted-foreground">Your bags, ready to go</p>
            <h1 className="mt-3 text-[clamp(40px,9vw,64px)] leading-[1.02] font-extrabold tracking-tight text-[#2b2622] dark:text-foreground">
              Pack in.
              <br />
              Stick it.
              <br />
              Forget it.
            </h1>
            <p className="mx-auto mt-5 max-w-md text-[19px] leading-relaxed text-[#5e5247] md:mx-0 dark:text-muted-foreground">
              Your bag pack list for every trip — so you never have to remember it next time. Snap a photo of your bag, add
              what&apos;s inside and build a visual wall of ready-to-go kits.
            </p>
            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row md:justify-start">
              <TryButton />
              <a href="#demo" className="inline-flex h-[50px] items-center px-4 text-body font-semibold text-primary">
                Watch it work ↓
              </a>
            </div>
            <p className="mt-4 text-footnote text-[#7a6a56] dark:text-muted-foreground">Free · No sign-up · Works in your phone&apos;s browser</p>
          </div>
          <div id="demo" className="scroll-mt-16">
            <DemoPhone />
          </div>
        </section>

        {/* Sample board */}
        <section className="mx-auto max-w-5xl px-5 pb-20">
          <div
            className="felt felt-panel mx-auto grid max-w-3xl grid-cols-2 items-center gap-x-4 gap-y-6 rounded-[28px] p-6 sm:p-10 md:grid-cols-4"
            aria-label="An example BagReady board"
          >
            {sampleStickers.map((sticker) => (
              <div key={sticker.name} className={`flex flex-col items-center ${sticker.cell}`}>
                <BagSticker
                  photoUrl={sticker.photoUrl}
                  emoji={sticker.emoji}
                  alt={sticker.photoUrl ? "A real backpack, cut out as a sticker" : ""}
                  className={sticker.photoUrl ? "w-full" : "w-[78%]"}
                />
                <StickerTag name={sticker.name} occasion={sticker.occasion} progress={sticker.progress} />
              </div>
            ))}
          </div>
          <p className="mt-4 text-center text-subhead text-[#5e5247] dark:text-muted-foreground">
            A real backpack, snapped and stuck — next to the rest of the family&apos;s bags.
          </p>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-5xl px-5 pb-20">
          <h2 className="text-center text-[clamp(28px,6vw,40px)] font-bold tracking-tight">How it works</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, body }, i) => (
              <li key={title} className="rounded-[20px] bg-card/85 p-6 shadow-[0_1px_2px_rgb(40_28_10/0.12)] backdrop-blur">
                <span className="grid size-11 place-items-center rounded-full bg-primary/10 text-primary">
                  <Icon className="size-5" />
                </span>
                <p className="mt-4 text-footnote font-semibold text-muted-foreground">Step {i + 1}</p>
                <h3 className="text-title-3 font-semibold">{title}</h3>
                <p className="mt-1.5 text-subhead text-muted-foreground">{body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Occasions */}
        <section className="mx-auto max-w-5xl px-5 pb-20">
          <h2 className="text-center text-[clamp(28px,6vw,40px)] font-bold tracking-tight">A bag for every occasion</h2>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {bagOccasions.map((occasion, i) => (
              <div key={occasion} className="flex flex-col items-center rounded-[20px] bg-card/85 p-5 text-center backdrop-blur">
                <div className={`w-20 ${i % 2 ? "rotate-6" : "-rotate-6"}`}>
                  <BagSticker photoUrl={null} emoji={occasionMeta[occasion].emoji} />
                </div>
                <h3 className="mt-3 text-body font-semibold">{occasionMeta[occasion].label}</h3>
                <p className="text-footnote text-muted-foreground">{occasionMeta[occasion].tagline}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto max-w-5xl px-5 pb-16 text-center">
          <div className="rounded-[28px] bg-card/85 px-6 py-12 backdrop-blur">
            <Sparkles className="mx-auto size-7 text-primary" />
            <h2 className="mt-3 text-[clamp(26px,5.5vw,36px)] font-bold tracking-tight">Never repack from memory again.</h2>
            <p className="mx-auto mt-2 max-w-md text-body text-muted-foreground">
              Start a board in seconds, snap your first bag and send the link to the people you pack with.
            </p>
            <div className="mt-6">
              <TryButton label="Start your board" />
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-5xl px-5 pb-[max(2rem,env(safe-area-inset-bottom))] text-center text-footnote text-[#7a6a56] dark:text-muted-foreground">
        Built with Next.js and Supabase — Realtime, Storage and Edge Functions.{" "}
        <a href="https://github.com/pss-coder/Bag-Ready" className="font-semibold text-primary">
          View on GitHub
        </a>
      </footer>
    </FeltBackground>
  );
}

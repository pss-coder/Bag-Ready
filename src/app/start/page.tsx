import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { BagSticker } from "@/features/bag-walls/components/bag-sticker";
import { FeltBackground } from "@/features/bag-walls/components/felt-background";
import { StartWallForm } from "@/features/bag-walls/components/start-wall-form";
import { occasionMeta } from "@/features/bag-walls/occasions";
import { bagOccasions } from "@/features/bag-walls/types";

export const metadata: Metadata = {
  title: "Start a board · BagReady",
  description: "Name your board, snap your first bag and share the link with friends and family.",
};

export default function StartPage() {
  return (
    <FeltBackground>
      <main className="mx-auto flex max-w-lg flex-col px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <Link href="/" className="-ml-2 flex h-11 w-fit items-center text-body text-primary">
          <ChevronLeft className="size-6" /> BagReady
        </Link>
        <h1 className="mt-2 text-large-title font-bold tracking-tight">Start a bag board</h1>
        <p className="mt-2 text-body text-muted-foreground">
          Name your board, then snap your first bag. Share the link and everyone can stick theirs on too.
        </p>

        <div className="my-8 grid grid-cols-4 gap-2" aria-hidden>
          {bagOccasions.map((occasion, i) => (
            <div key={occasion} className={i % 2 ? "translate-y-3" : ""}>
              <div className={i % 2 ? "rotate-3" : "-rotate-3"}>
                <BagSticker photoUrl={null} emoji={occasionMeta[occasion].emoji} />
              </div>
              <p className="mt-1 text-center text-caption font-medium text-muted-foreground">{occasionMeta[occasion].label}</p>
            </div>
          ))}
        </div>

        <StartWallForm />
      </main>
    </FeltBackground>
  );
}

"use client";

import { Camera, Info } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { preloadCutoutModel } from "../cutout";
import { occasionMeta } from "../occasions";
import { type Bag, bagOccasions, type NewBag } from "../types";
import { useBagWall } from "../use-bag-wall";
import { AddBagFlow } from "./add-bag-flow";
import { BagDetailSheet } from "./bag-detail-sheet";
import { BagPinMagnet } from "./bag-pin-magnet";
import { FridgeDoor, MagnetBoard } from "./fridge-door";
import { JoinWallCard } from "./join-wall-card";
import { WallHeader } from "./wall-header";

/** Highlights bags that arrive after the first load (yours or a friend's, via realtime). */
function useNewlyStuck(bags: Bag[] | null) {
  const seen = useRef<Set<string> | null>(null);
  const [fresh, setFresh] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!bags) return;
    if (!seen.current) {
      seen.current = new Set(bags.map((bag) => bag.id));
      return;
    }
    const arrivals = bags.filter((bag) => !seen.current!.has(bag.id)).map((bag) => bag.id);
    if (!arrivals.length) return;
    arrivals.forEach((id) => seen.current!.add(id));
    // Arrivals come from an external store (realtime); flag them for the stick animation.
    setFresh(new Set(arrivals));
    const timer = window.setTimeout(() => setFresh(new Set()), 1200);
    return () => window.clearTimeout(timer);
  }, [bags]);

  return fresh;
}

export function BagWallView({ slug }: { slug: string }) {
  const { state, mode, join, addBag, removeBag, toggleItem, addItem } = useBagWall(slug);
  const [adding, setAdding] = useState(false);
  const [openBagId, setOpenBagId] = useState<string | null>(null);

  const snapshot = state.status === "ready" ? state.snapshot : null;
  const fresh = useNewlyStuck(snapshot?.bags ?? null);

  useEffect(() => {
    if (state.status === "ready") preloadCutoutModel();
  }, [state.status]);

  if (state.status === "loading") {
    return (
      <FridgeDoor>
        <div className="grid min-h-dvh place-items-center text-subhead text-muted-foreground" aria-live="polite">
          Opening the fridge…
        </div>
      </FridgeDoor>
    );
  }

  if (state.status === "error") {
    return (
      <FridgeDoor>
        <div className="mx-auto max-w-sm px-6 pt-[20vh] text-center">
          <p className="text-title-3 font-semibold">Couldn&apos;t open this fridge</p>
          <p className="mt-1 text-subhead text-muted-foreground">{state.message}</p>
        </div>
      </FridgeDoor>
    );
  }

  if (state.status === "needs-join") {
    return (
      <FridgeDoor>
        <JoinWallCard onJoin={join} />
      </FridgeDoor>
    );
  }

  const { wall, bags, members, currentUserId } = state.snapshot;
  const openBag = bags.find((bag) => bag.id === openBagId) ?? null;

  async function handleAddBag(input: Omit<NewBag, "position">) {
    const bag = await addBag(input);
    window.setTimeout(() => {
      document.getElementById(`occasion-${bag.occasion}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 350);
  }

  async function handleRemove(bag: Bag) {
    setOpenBagId(null);
    await removeBag(bag);
  }

  return (
    <FridgeDoor>
      <WallHeader title={wall.name} members={members} onAddBag={() => setAdding(true)} />

      {mode === "demo" && (
        <div className="mx-auto max-w-5xl px-4 sm:px-8">
          <p className="flex items-start gap-2 rounded-[12px] bg-card/70 px-3 py-2 text-footnote text-muted-foreground backdrop-blur">
            <Info className="mt-0.5 size-4 shrink-0" />
            Demo mode: bags are saved in this browser only. Connect Supabase to share the wall.
          </p>
        </div>
      )}

      <main className="mx-auto max-w-5xl space-y-9 px-4 pt-5 pb-36 sm:px-8">
        {bags.length === 0 && (
          <div className="mx-auto flex max-w-xs flex-col items-center gap-3 pt-10 text-center">
            <span className="text-6xl" aria-hidden>🧲</span>
            <h2 className="text-title-3 font-semibold">The fridge is empty</h2>
            <p className="text-subhead text-muted-foreground">Snap your work bag, your day-out bag or the family bag to get started.</p>
            <Button className="mt-2" onClick={() => setAdding(true)}>
              <Camera /> Snap a Bag
            </Button>
          </div>
        )}

        {bagOccasions.map((occasion) => {
          const group = bags.filter((bag) => bag.occasion === occasion);
          if (!group.length) return null;
          return (
            <section key={occasion} id={`occasion-${occasion}`} className="scroll-mt-16" aria-labelledby={`heading-${occasion}`}>
              <div className="mb-3 flex items-baseline justify-between px-1">
                <h2 id={`heading-${occasion}`} className="text-title-3 font-bold tracking-tight">
                  {occasionMeta[occasion].label}
                </h2>
                <span className="text-footnote text-muted-foreground">{occasionMeta[occasion].tagline}</span>
              </div>
              <MagnetBoard>
                {group.map((bag) => (
                  <BagPinMagnet key={bag.id} bag={bag} justStuck={fresh.has(bag.id)} onOpen={setOpenBagId} />
                ))}
              </MagnetBoard>
            </section>
          );
        })}
      </main>

      {/* Primary action in thumb reach on phones */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-20 px-5 pt-3 sm:hidden">
        <Button size="lg" className="w-full shadow-[0_8px_24px_-6px_rgb(0_122_255/0.55)]" onClick={() => setAdding(true)}>
          <Camera className="size-5" /> Snap Your Bag
        </Button>
      </div>

      <AddBagFlow open={adding} onOpenChange={setAdding} onSubmit={handleAddBag} />
      <BagDetailSheet
        bag={openBag}
        currentUserId={currentUserId}
        onOpenChange={(open) => !open && setOpenBagId(null)}
        onToggleItem={toggleItem}
        onAddItem={addItem}
        onRemove={handleRemove}
      />
    </FridgeDoor>
  );
}

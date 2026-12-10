"use client";

import { Camera, Info } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { preloadCutoutModel } from "../cutout";
import type { Bag, BagOccasion, BagPosition, NewBag } from "../types";
import { useBagWall } from "../use-bag-wall";
import { AddBagFlow } from "./add-bag-flow";
import { BagDetailSheet } from "./bag-detail-sheet";
import { FridgeCanvas } from "./fridge-canvas";
import { FridgeDoor } from "./fridge-door";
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
  const { state, mode, join, addBag, removeBag, moveBag, tidyUp, toggleItem, addItem, live } = useBagWall(slug);
  const [adding, setAdding] = useState(false);
  const [filter, setFilter] = useState<BagOccasion | "all">("all");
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
    await addBag(input);
    setFilter("all");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDrop(bagId: string, position: BagPosition) {
    live.sendDragEnd(bagId);
    moveBag(bagId, position).catch((error: unknown) =>
      toast.error(error instanceof Error ? error.message : "Could not move the bag"),
    );
  }

  function handleTidy() {
    tidyUp().catch((error: unknown) => toast.error(error instanceof Error ? error.message : "Could not tidy the fridge"));
  }

  async function handleRemove(bag: Bag) {
    setOpenBagId(null);
    await removeBag(bag);
  }

  return (
    <FridgeDoor>
      <WallHeader
        title={wall.name}
        slug={wall.slug}
        members={members}
        peers={live.peers}
        filter={filter}
        onFilter={setFilter}
        onTidy={handleTidy}
        onAddBag={() => setAdding(true)}
      />

      {mode === "demo" && (
        <div className="mx-auto max-w-3xl px-4">
          <p className="flex items-start gap-2 rounded-[12px] bg-card/70 px-3 py-2 text-footnote text-muted-foreground backdrop-blur">
            <Info className="mt-0.5 size-4 shrink-0" />
            Demo mode: open this wall in a second tab to see live dragging. Connect Supabase to share it with others.
          </p>
        </div>
      )}

      <main className="mx-auto max-w-3xl px-3 pt-3 pb-36 sm:px-4">
        <div className="relative">
          <FridgeCanvas
            bags={bags}
            freshIds={fresh}
            filter={filter}
            peers={live.peers}
            cursors={live.cursors}
            remoteDrags={live.remoteDrags}
            onOpen={setOpenBagId}
            onDrag={live.sendDrag}
            onDrop={handleDrop}
            onCursor={live.sendCursor}
            onCursorLeave={live.hideCursor}
          />
          {bags.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center">
              <span className="text-6xl" aria-hidden>🧲</span>
              <h2 className="text-title-3 font-semibold">The fridge is empty</h2>
              <p className="text-subhead text-muted-foreground">Snap your work bag, your day-out bag or the family bag to get started.</p>
              <Button className="pointer-events-auto mt-2" onClick={() => setAdding(true)}>
                <Camera /> Snap a Bag
              </Button>
            </div>
          )}
        </div>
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

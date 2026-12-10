"use client";

import { Plus, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import type { NewPackingKit } from "../types";
import { usePackingKits } from "../use-packing-kits";
import { AppHeader } from "./app-header";
import { BagMagnet } from "./bag-magnet";
import { FridgeDoor, MagnetBoard } from "./fridge-door";
import { KitDetailSheet } from "./kit-detail-sheet";
import { NewBagSheet } from "./new-bag-sheet";

export function PackingKitFridge() {
  const { kits, createKit, toggleItem, addItem, removeKit, resetToSeed } = usePackingKits();
  const [creating, setCreating] = useState(false);
  const [openKitId, setOpenKitId] = useState<string | null>(null);
  const [justStuckId, setJustStuckId] = useState<string | null>(null);

  const openKit = kits.find((kit) => kit.id === openKitId) ?? null;

  useEffect(() => {
    if (!justStuckId) return;
    const timer = window.setTimeout(() => setJustStuckId(null), 900);
    return () => window.clearTimeout(timer);
  }, [justStuckId]);

  function handleCreate(input: NewPackingKit) {
    const kit = createKit(input);
    setCreating(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
    // Let the sheet close before the magnet drops onto the fridge.
    window.setTimeout(() => setJustStuckId(kit.id), 250);
  }

  function handleRemove(kitId: string) {
    setOpenKitId(null);
    removeKit(kitId);
  }

  return (
    <FridgeDoor>
      <AppHeader kitCount={kits.length} onCreate={() => setCreating(true)} />
      <main className="mx-auto max-w-5xl px-5 pt-4 pb-32 sm:px-10">
        {kits.length > 0 ? (
          <MagnetBoard>
            {kits.map((kit) => (
              <BagMagnet key={kit.id} kit={kit} justStuck={kit.id === justStuckId} onOpen={setOpenKitId} />
            ))}
          </MagnetBoard>
        ) : (
          <div className="mx-auto flex max-w-xs flex-col items-center gap-3 pt-16 text-center">
            <span className="text-6xl" aria-hidden>🧲</span>
            <h2 className="text-title-3 font-semibold">Your fridge is empty</h2>
            <p className="text-subhead text-muted-foreground">Pack your first bag and stick it up here.</p>
            <Button onClick={() => setCreating(true)} className="mt-2">
              <Plus /> New Bag
            </Button>
            <Button variant="ghost" className="text-primary hover:bg-transparent" onClick={resetToSeed}>
              <RotateCcw /> Restore sample bags
            </Button>
          </div>
        )}
      </main>

      {/* Bottom toolbar keeps the primary action in thumb reach on phones */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-20 px-5 pt-3 sm:hidden">
        <Button size="lg" className="w-full shadow-[0_8px_24px_-6px_rgb(0_122_255/0.55)]" onClick={() => setCreating(true)}>
          <Plus className="size-5" strokeWidth={2.5} /> New Bag
        </Button>
      </div>

      <NewBagSheet open={creating} onOpenChange={setCreating} onCreate={handleCreate} />
      <KitDetailSheet
        kit={openKit}
        onOpenChange={(open) => !open && setOpenKitId(null)}
        onToggleItem={toggleItem}
        onAddItem={addItem}
        onRemove={handleRemove}
      />
    </FridgeDoor>
  );
}

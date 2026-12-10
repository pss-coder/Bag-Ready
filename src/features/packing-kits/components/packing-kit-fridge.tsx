"use client";

import { useEffect, useState } from "react";
import type { NewPackingKit } from "../types";
import { usePackingKits } from "../use-packing-kits";
import { AppHeader } from "./app-header";
import { BagMagnet } from "./bag-magnet";
import { FridgeDoor, MagnetBoard } from "./fridge-door";
import { KitDetailSheet } from "./kit-detail-sheet";
import { NewBagSheet } from "./new-bag-sheet";

export function PackingKitFridge() {
  const { kits, createKit, toggleItem, addItem, removeKit } = usePackingKits();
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
        <MagnetBoard>
          {kits.map((kit) => (
            <BagMagnet key={kit.id} kit={kit} justStuck={kit.id === justStuckId} onOpen={setOpenKitId} />
          ))}
        </MagnetBoard>
      </main>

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

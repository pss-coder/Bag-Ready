"use client";

import { useState } from "react";
import { usePackingKits } from "../use-packing-kits";
import { AppHeader } from "./app-header";
import { BagMagnet } from "./bag-magnet";
import { FridgeDoor, MagnetBoard } from "./fridge-door";

export function PackingKitFridge() {
  const { kits } = usePackingKits();
  const [, setOpenKitId] = useState<string | null>(null);

  return (
    <FridgeDoor>
      <AppHeader kitCount={kits.length} onCreate={() => {}} />
      <main className="mx-auto max-w-5xl px-5 pt-4 pb-32 sm:px-10">
        <MagnetBoard>
          {kits.map((kit) => (
            <BagMagnet key={kit.id} kit={kit} onOpen={setOpenKitId} />
          ))}
        </MagnetBoard>
      </main>
    </FridgeDoor>
  );
}

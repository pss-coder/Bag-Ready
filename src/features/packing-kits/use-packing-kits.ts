"use client";

import { useCallback, useEffect, useState } from "react";
import { seedPackingKits } from "./seed";
import type { NewPackingKit, PackingKit } from "./types";

const storageKey = "bagready.kits.v1";

function createId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

function readStoredKits(): PackingKit[] | null {
  try {
    const raw = window.localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as PackingKit[]) : null;
  } catch {
    return null;
  }
}

/**
 * Local-only packing kit store seeded with dummy data.
 * Swap the persistence layer for Supabase when the backend is connected.
 */
export function usePackingKits() {
  const [kits, setKits] = useState<PackingKit[]>(seedPackingKits);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const stored = readStoredKits();
    // Hydrate from localStorage after mount so server and client markup match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (stored) setKits(stored);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(storageKey, JSON.stringify(kits));
  }, [kits, hydrated]);

  const createKit = useCallback((input: NewPackingKit) => {
    const id = createId("kit");
    const kit: PackingKit = {
      id,
      name: input.name.trim(),
      travelOccasion: input.travelOccasion,
      emoji: input.emoji,
      magnetColor: input.magnetColor,
      tilt: Math.round((Math.random() * 5 - 2.5) * 10) / 10,
      items: input.itemNames.map((name) => ({ id: createId("item"), name, packed: false })),
      createdAt: new Date().toISOString(),
    };
    setKits((current) => [kit, ...current]);
    return kit;
  }, []);

  const updateKit = useCallback((kitId: string, update: (kit: PackingKit) => PackingKit) => {
    setKits((current) => current.map((kit) => (kit.id === kitId ? update(kit) : kit)));
  }, []);

  const toggleItem = useCallback(
    (kitId: string, itemId: string) =>
      updateKit(kitId, (kit) => ({
        ...kit,
        items: kit.items.map((item) => (item.id === itemId ? { ...item, packed: !item.packed } : item)),
      })),
    [updateKit],
  );

  const addItem = useCallback(
    (kitId: string, name: string) =>
      updateKit(kitId, (kit) => ({
        ...kit,
        items: [...kit.items, { id: createId("item"), name: name.trim(), packed: false }],
      })),
    [updateKit],
  );

  const removeKit = useCallback((kitId: string) => {
    setKits((current) => current.filter((kit) => kit.id !== kitId));
  }, []);

  const resetToSeed = useCallback(() => setKits(seedPackingKits), []);

  return { kits, createKit, toggleItem, addItem, removeKit, resetToSeed };
}

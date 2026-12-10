"use client";

import type { WallLoadResult, WallRepository } from "./repository";
import type { Bag, BagWall, WallMember } from "./types";
import { demoWall, seedDemoBags } from "./seed";

const storageKey = "bagready.demo.v2";
const userKey = "bagready.demo.user";

type DemoState = {
  walls: BagWall[];
  members: Record<string, WallMember[]>;
  bags: Bag[];
};

function currentUserId() {
  let id = window.localStorage.getItem(userKey);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(userKey, id);
  }
  return id;
}

function initialState(): DemoState {
  return { walls: [demoWall], members: { [demoWall.id]: [] }, bags: seedDemoBags };
}

function read(): DemoState {
  try {
    const raw = window.localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as DemoState) : initialState();
  } catch {
    return initialState();
  }
}

function write(state: DemoState) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Photos are stored as data URLs; drop the oldest photos if storage is full.
    const trimmed = { ...state, bags: state.bags.map((bag, i) => (i > 3 ? { ...bag, photoUrl: null } : bag)) };
    window.localStorage.setItem(storageKey, JSON.stringify(trimmed));
  }
  window.dispatchEvent(new Event("bagready-demo-change"));
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function randomSlug() {
  return crypto.randomUUID().replaceAll("-", "").slice(0, 10);
}

function upsertMember(state: DemoState, wallId: string, displayName: string) {
  const userId = currentUserId();
  const members = (state.members[wallId] ?? []).filter((m) => m.userId !== userId);
  state.members[wallId] = [...members, { userId, displayName }];
}

/** Local-only repository used when Supabase env vars are missing. Syncs across tabs via localStorage. */
export function createDemoRepository(): WallRepository {
  return {
    mode: "demo",

    async createWall(wallName, displayName) {
      const state = read();
      const wall = { id: crypto.randomUUID(), slug: randomSlug(), name: wallName.trim() };
      state.walls.push(wall);
      upsertMember(state, wall.id, displayName);
      write(state);
      return wall.slug;
    },

    async joinWall(slug, displayName) {
      const state = read();
      let wall = state.walls.find((w) => w.slug === slug);
      if (!wall) {
        wall = { id: crypto.randomUUID(), slug, name: "Shared bag wall" };
        state.walls.push(wall);
      }
      upsertMember(state, wall.id, displayName);
      write(state);
    },

    async loadWall(slug): Promise<WallLoadResult> {
      const state = read();
      const wall = state.walls.find((w) => w.slug === slug);
      const userId = currentUserId();
      const members = wall ? (state.members[wall.id] ?? []) : [];
      if (!wall || !members.some((m) => m.userId === userId)) return { status: "needs-join" };
      return {
        status: "ready",
        snapshot: {
          wall,
          members,
          currentUserId: userId,
          bags: state.bags.filter((bag) => bag.wallId === wall.id),
        },
      };
    },

    async addBag(wallId, ownerName, input) {
      const state = read();
      const id = crypto.randomUUID();
      const bag: Bag = {
        id,
        wallId,
        ownerId: currentUserId(),
        ownerName,
        name: input.name,
        occasion: input.occasion,
        emoji: input.emoji,
        enamelColor: input.enamelColor,
        photoUrl: input.photo ? await blobToDataUrl(input.photo) : null,
        items: input.itemNames.map((name) => ({ id: crypto.randomUUID(), bagId: id, name, packed: false, addedByName: ownerName })),
        createdAt: new Date().toISOString(),
      };
      state.bags = [bag, ...state.bags];
      write(state);
      return bag;
    },

    async removeBag(bag) {
      const state = read();
      state.bags = state.bags.filter((b) => b.id !== bag.id);
      write(state);
    },

    async addItem(bagId, name, addedByName) {
      const state = read();
      const item = { id: crypto.randomUUID(), bagId, name, packed: false, addedByName };
      state.bags = state.bags.map((bag) => (bag.id === bagId ? { ...bag, items: [...bag.items, item] } : bag));
      write(state);
      return item;
    },

    async setItemPacked(itemId, packed) {
      const state = read();
      state.bags = state.bags.map((bag) => ({
        ...bag,
        items: bag.items.map((item) => (item.id === itemId ? { ...item, packed } : item)),
      }));
      write(state);
    },

    subscribe(_wallId, onChange) {
      const onStorage = (event: StorageEvent) => event.key === storageKey && onChange();
      window.addEventListener("storage", onStorage);
      window.addEventListener("bagready-demo-change", onChange);
      return () => {
        window.removeEventListener("storage", onStorage);
        window.removeEventListener("bagready-demo-change", onChange);
      };
    },
  };
}

"use client";

import { type LiveCursor, type LiveDrag, type LivePeer, throttle } from "./live/types";
import type { WallLoadResult, WallRepository } from "./repository";
import { demoWall, seedDemoBags } from "./seed";
import type { Bag, BagWall, WallMember } from "./types";

const storageKey = "bagready.demo.v3";
const userKey = "bagready.demo.user";
const channelName = "bagready-demo";

type DemoState = {
  walls: BagWall[];
  members: Record<string, WallMember[]>;
  bags: Bag[];
};

type DemoMessage =
  | { type: "data" }
  | { type: "presence"; wallId: string; peer: LivePeer }
  | { type: "leave"; wallId: string; userId: string }
  | { type: "cursor"; wallId: string; cursor: LiveCursor }
  | { type: "cursor-hide"; wallId: string; userId: string }
  | { type: "drag"; wallId: string; drag: LiveDrag }
  | { type: "drag-end"; wallId: string; bagId: string; userId: string };

/** One id per tab, so two tabs behave like two people in demo mode. */
function currentUserId() {
  let id = window.sessionStorage.getItem(userKey);
  if (!id) {
    id = crypto.randomUUID();
    window.sessionStorage.setItem(userKey, id);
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

let channel: BroadcastChannel | null = null;
function demoChannel() {
  channel ??= new BroadcastChannel(channelName);
  return channel;
}

function write(state: DemoState) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // Photos are stored as data URLs; drop older photos if storage is full.
    const trimmed = { ...state, bags: state.bags.map((bag, i) => (i > 3 ? { ...bag, photoUrl: null } : bag)) };
    window.localStorage.setItem(storageKey, JSON.stringify(trimmed));
  }
  demoChannel().postMessage({ type: "data" } satisfies DemoMessage);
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

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Local-only repository used when Supabase env vars are missing. Tabs sync via BroadcastChannel. */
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
        snapshot: { wall, members, currentUserId: userId, bags: state.bags.filter((bag) => bag.wallId === wall.id) },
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
        ...input.position,
        z: Math.max(0, ...state.bags.map((b) => b.z)) + 1,
        movedByName: null,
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

    async moveBag(bagId, position) {
      const state = read();
      const z = Math.max(0, ...state.bags.map((b) => b.z)) + 1;
      const wallId = state.bags.find((b) => b.id === bagId)?.wallId;
      const me = wallId ? state.members[wallId]?.find((m) => m.userId === currentUserId()) : undefined;
      state.bags = state.bags.map((bag) =>
        bag.id === bagId
          ? {
              ...bag,
              posX: clamp(position.posX, 0, 1),
              posY: clamp(position.posY, 0, 1),
              rotation: clamp(position.rotation, -8, 8),
              z,
              movedByName: me?.displayName ?? null,
            }
          : bag,
      );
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

    connect(wallId, me, handlers) {
      const bus = new BroadcastChannel(channelName);
      const peers = new Map<string, { peer: LivePeer; seen: number }>([[me.userId, { peer: me, seen: Infinity }]]);
      const emitPeers = () => handlers.onPeers([...peers.values()].map((entry) => entry.peer));
      const post = (message: DemoMessage) => bus.postMessage(message);

      bus.onmessage = ({ data }: MessageEvent<DemoMessage>) => {
        if (data.type === "data") return handlers.onDataChange();
        if (data.wallId !== wallId) return;
        switch (data.type) {
          case "presence": {
            const isNew = !peers.has(data.peer.userId);
            peers.set(data.peer.userId, { peer: data.peer, seen: Date.now() });
            if (isNew) {
              emitPeers();
              post({ type: "presence", wallId, peer: me });
            }
            break;
          }
          case "leave":
            peers.delete(data.userId);
            emitPeers();
            handlers.onCursor({ userId: data.userId, gone: true });
            break;
          case "cursor":
            handlers.onCursor(data.cursor);
            break;
          case "cursor-hide":
            handlers.onCursor({ userId: data.userId, gone: true });
            break;
          case "drag":
            handlers.onDrag(data.drag);
            break;
          case "drag-end":
            handlers.onDragEnd(data.bagId, data.userId);
            break;
        }
      };

      // Presence emulation: heartbeat every 2 s, forget tabs silent for 6 s.
      post({ type: "presence", wallId, peer: me });
      emitPeers();
      const heartbeat = window.setInterval(() => {
        post({ type: "presence", wallId, peer: me });
        const cutoff = Date.now() - 6000;
        let changed = false;
        for (const [id, entry] of peers) {
          if (entry.seen < cutoff) {
            peers.delete(id);
            changed = true;
          }
        }
        if (changed) emitPeers();
      }, 2000);

      // Also pick up localStorage writes from tabs that predate this channel.
      const onStorage = (event: StorageEvent) => event.key === storageKey && handlers.onDataChange();
      window.addEventListener("storage", onStorage);

      return {
        sendCursor: throttle((x: number, y: number) => post({ type: "cursor", wallId, cursor: { userId: me.userId, x, y } })),
        hideCursor: () => post({ type: "cursor-hide", wallId, userId: me.userId }),
        sendDrag: throttle((drag: LiveDrag) => post({ type: "drag", wallId, drag })),
        sendDragEnd: (bagId) => post({ type: "drag-end", wallId, bagId, userId: me.userId }),
        leave: () => {
          post({ type: "leave", wallId, userId: me.userId });
          window.clearInterval(heartbeat);
          window.removeEventListener("storage", onStorage);
          bus.close();
        },
      };
    },
  };
}

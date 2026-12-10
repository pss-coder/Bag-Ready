"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getWallRepository } from "./get-repository";
import { findFreeSpot, tidyLayout } from "./layout";
import { colorForUser, type LiveCursor, type LiveDrag, type LivePeer, type LiveSession } from "./live/types";
import type { Bag, BagPosition, NewBag, WallSnapshot } from "./types";

type WallState =
  | { status: "loading" }
  | { status: "needs-join" }
  | { status: "error"; message: string }
  | { status: "ready"; snapshot: WallSnapshot };

const displayNameKey = "bagready.displayName";

export function getSavedDisplayName() {
  return typeof window === "undefined" ? "" : (window.localStorage.getItem(displayNameKey) ?? "");
}

export function saveDisplayName(name: string) {
  window.localStorage.setItem(displayNameKey, name.trim());
}

function message(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong";
}

/** Loads a shared bag wall, keeps it live, and exposes optimistic mutations. */
export function useBagWall(slug: string) {
  const repository = getWallRepository();
  const [state, setState] = useState<WallState>({ status: "loading" });
  const refreshTimer = useRef<number | null>(null);

  const refresh = useCallback(async () => {
    try {
      const result = await repository.loadWall(slug);
      setState(result.status === "ready" ? { status: "ready", snapshot: result.snapshot } : { status: "needs-join" });
    } catch (error) {
      setState({ status: "error", message: message(error) });
    }
  }, [repository, slug]);

  // Debounce bursts of realtime events (a new bag inserts several item rows).
  const scheduleRefresh = useCallback(() => {
    if (refreshTimer.current) window.clearTimeout(refreshTimer.current);
    refreshTimer.current = window.setTimeout(() => void refresh(), 150);
  }, [refresh]);

  useEffect(() => {
    // Initial fetch from an external store.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  // ---- Live channel: presence, cursors, drags, database changes ----
  const wallId = state.status === "ready" ? state.snapshot.wall.id : null;
  const myUserId = state.status === "ready" ? state.snapshot.currentUserId : null;
  const myName =
    state.status === "ready"
      ? (state.snapshot.members.find((m) => m.userId === state.snapshot.currentUserId)?.displayName ?? getSavedDisplayName())
      : "";
  const me = useMemo<LivePeer | null>(
    () => (myUserId ? { userId: myUserId, displayName: myName || "Someone", color: colorForUser(myUserId) } : null),
    [myUserId, myName],
  );
  const [peers, setPeers] = useState<LivePeer[]>([]);
  const [cursors, setCursors] = useState<Record<string, LiveCursor & { at: number }>>({});
  const [remoteDrags, setRemoteDrags] = useState<Record<string, LiveDrag>>({});
  const session = useRef<LiveSession | null>(null);

  useEffect(() => {
    if (!wallId || !me) return;
    const live = repository.connect(wallId, me, {
      onPeers: setPeers,
      onCursor: (cursor) =>
        setCursors((current) => {
          const next = { ...current };
          if ("gone" in cursor) delete next[cursor.userId];
          else next[cursor.userId] = { ...cursor, at: Date.now() };
          return next;
        }),
      onDrag: (drag) => setRemoteDrags((current) => ({ ...current, [drag.bagId]: drag })),
      onDragEnd: (bagId, userId) =>
        setRemoteDrags((current) => {
          if (current[bagId]?.userId !== userId) return current;
          const next = { ...current };
          delete next[bagId];
          return next;
        }),
      onDataChange: scheduleRefresh,
    });
    session.current = live;
    return () => {
      live.leave();
      session.current = null;
    };
  }, [repository, wallId, me, scheduleRefresh]);

  const sendCursor = useCallback((x: number, y: number) => session.current?.sendCursor(x, y), []);
  const hideCursor = useCallback(() => session.current?.hideCursor(), []);
  const sendDrag = useCallback(
    (bagId: string, position: BagPosition) => {
      if (me) session.current?.sendDrag({ bagId, ...position, userId: me.userId, displayName: me.displayName, color: me.color });
    },
    [me],
  );
  const sendDragEnd = useCallback((bagId: string) => session.current?.sendDragEnd(bagId), []);

  const updateBags = useCallback((update: (bags: Bag[]) => Bag[]) => {
    setState((current) =>
      current.status === "ready"
        ? { ...current, snapshot: { ...current.snapshot, bags: update(current.snapshot.bags) } }
        : current,
    );
  }, []);

  const join = useCallback(
    async (displayName: string) => {
      saveDisplayName(displayName);
      await repository.joinWall(slug, displayName);
      await refresh();
    },
    [repository, slug, refresh],
  );

  const currentName = useCallback(() => {
    if (state.status !== "ready") return getSavedDisplayName();
    const me = state.snapshot.members.find((m) => m.userId === state.snapshot.currentUserId);
    return me?.displayName ?? getSavedDisplayName() ?? "Someone";
  }, [state]);

  const addBag = useCallback(
    async (input: Omit<NewBag, "position">) => {
      if (state.status !== "ready") throw new Error("Wall is not ready");
      const position = findFreeSpot(state.snapshot.bags);
      const bag = await repository.addBag(state.snapshot.wall.id, currentName() || "Someone", { ...input, position });
      updateBags((bags) => [bag, ...bags.filter((b) => b.id !== bag.id)]);
      return bag;
    },
    [repository, state, currentName, updateBags],
  );

  const removeBag = useCallback(
    async (bag: Bag) => {
      updateBags((bags) => bags.filter((b) => b.id !== bag.id));
      try {
        await repository.removeBag(bag);
      } catch (error) {
        await refresh();
        throw error;
      }
    },
    [repository, updateBags, refresh],
  );

  const toggleItem = useCallback(
    async (bagId: string, itemId: string, packed: boolean) => {
      updateBags((bags) =>
        bags.map((bag) =>
          bag.id === bagId
            ? { ...bag, items: bag.items.map((item) => (item.id === itemId ? { ...item, packed } : item)) }
            : bag,
        ),
      );
      try {
        await repository.setItemPacked(itemId, packed);
      } catch (error) {
        await refresh();
        throw error;
      }
    },
    [repository, updateBags, refresh],
  );

  const addItem = useCallback(
    async (bagId: string, name: string) => {
      const item = await repository.addItem(bagId, name.trim(), currentName() || "Someone");
      updateBags((bags) =>
        bags.map((bag) =>
          bag.id === bagId && !bag.items.some((i) => i.id === item.id) ? { ...bag, items: [...bag.items, item] } : bag,
        ),
      );
    },
    [repository, updateBags, currentName],
  );

  const moveBag = useCallback(
    async (bagId: string, position: BagPosition) => {
      updateBags((bags) => {
        const top = Math.max(0, ...bags.map((b) => b.z)) + 1;
        return bags.map((bag) => (bag.id === bagId ? { ...bag, ...position, z: top } : bag));
      });
      try {
        await repository.moveBag(bagId, position);
      } catch (error) {
        await refresh();
        throw error;
      }
    },
    [repository, updateBags, refresh],
  );

  const tidyUp = useCallback(async () => {
    if (state.status !== "ready") return;
    const layout = tidyLayout(state.snapshot.bags);
    updateBags((bags) => bags.map((bag) => ({ ...bag, ...(layout.get(bag.id) ?? {}) })));
    await Promise.all([...layout].map(([bagId, position]) => repository.moveBag(bagId, position)));
  }, [repository, state, updateBags]);

  return {
    state,
    mode: repository.mode,
    join,
    addBag,
    removeBag,
    moveBag,
    tidyUp,
    toggleItem,
    addItem,
    refresh,
    live: { me, peers, cursors, remoteDrags, sendCursor, hideCursor, sendDrag, sendDragEnd },
  };
}

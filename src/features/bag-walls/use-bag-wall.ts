"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getWallRepository } from "./get-repository";
import type { Bag, NewBag, WallSnapshot } from "./types";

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

  const wallId = state.status === "ready" ? state.snapshot.wall.id : null;
  useEffect(() => {
    if (!wallId) return;
    return repository.subscribe(wallId, scheduleRefresh);
  }, [repository, wallId, scheduleRefresh]);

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
    async (input: NewBag) => {
      if (state.status !== "ready") throw new Error("Wall is not ready");
      const bag = await repository.addBag(state.snapshot.wall.id, currentName() || "Someone", input);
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

  return { state, mode: repository.mode, join, addBag, removeBag, toggleItem, addItem, refresh };
}

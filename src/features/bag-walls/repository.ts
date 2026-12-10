import type { Bag, BagItem, NewBag, WallSnapshot } from "./types";

export type WallLoadResult =
  | { status: "ready"; snapshot: WallSnapshot }
  /** The wall may exist but this visitor has not joined it yet. */
  | { status: "needs-join" };

/** Persistence boundary for bag walls: Supabase in production, in-memory in demo mode. */
export interface WallRepository {
  readonly mode: "supabase" | "demo";
  createWall(wallName: string, displayName: string): Promise<string>;
  joinWall(slug: string, displayName: string): Promise<void>;
  loadWall(slug: string): Promise<WallLoadResult>;
  addBag(wallId: string, ownerName: string, input: NewBag): Promise<Bag>;
  removeBag(bag: Bag): Promise<void>;
  addItem(bagId: string, name: string, addedByName: string): Promise<BagItem>;
  setItemPacked(itemId: string, packed: boolean): Promise<void>;
  /** Calls onChange whenever anything on the wall changes; returns an unsubscribe function. */
  subscribe(wallId: string, onChange: () => void): () => void;
}

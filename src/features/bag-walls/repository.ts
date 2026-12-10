import type { LiveHandlers, LivePeer, LiveSession } from "./live/types";
import type { Bag, BagItem, BagPosition, NewBag, WallSnapshot } from "./types";

export type WallLoadResult =
  | { status: "ready"; snapshot: WallSnapshot }
  /** The wall may exist but this visitor has not joined it yet. */
  | { status: "needs-join" };

/** Persistence + realtime boundary: Supabase in production, localStorage/BroadcastChannel in demo mode. */
export interface WallRepository {
  readonly mode: "supabase" | "demo";
  createWall(wallName: string, displayName: string): Promise<string>;
  joinWall(slug: string, displayName: string): Promise<void>;
  loadWall(slug: string): Promise<WallLoadResult>;
  addBag(wallId: string, ownerName: string, input: NewBag): Promise<Bag>;
  removeBag(bag: Bag): Promise<void>;
  /** Any member may move any bag; persisted so late joiners see the same fridge. */
  moveBag(bagId: string, position: BagPosition): Promise<void>;
  addItem(bagId: string, name: string, addedByName: string): Promise<BagItem>;
  setItemPacked(itemId: string, packed: boolean): Promise<void>;
  /** Join the wall's live channel: presence, cursors, drags and database changes. */
  connect(wallId: string, me: LivePeer, handlers: LiveHandlers): LiveSession;
}

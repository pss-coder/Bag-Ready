"use client";

import { ensureAnonSession, getSupabase } from "@/lib/supabase/client";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { type LiveCursor, type LiveDrag, type LivePeer, throttle } from "./live/types";
import type { WallLoadResult, WallRepository } from "./repository";
import type { Bag, BagItem, BagOccasion, EnamelColor } from "./types";

const photoBucket = "bag-photos";
const signedUrlSeconds = 60 * 60;

type BagRow = {
  id: string;
  wall_id: string;
  owner_id: string;
  owner_name: string;
  name: string;
  occasion: BagOccasion;
  emoji: string;
  enamel_color: EnamelColor;
  photo_path: string | null;
  created_at: string;
  pos_x: number;
  pos_y: number;
  rotation: number;
  z: number;
  moved_by_name: string | null;
  bag_items: BagItemRow[];
};

type BagItemRow = {
  id: string;
  bag_id: string;
  name: string;
  packed: boolean;
  added_by_name: string | null;
  created_at: string;
};

function toItem(row: BagItemRow): BagItem {
  return { id: row.id, bagId: row.bag_id, name: row.name, packed: row.packed, addedByName: row.added_by_name };
}

function toBag(row: BagRow, photoUrl: string | null): Bag {
  return {
    id: row.id,
    wallId: row.wall_id,
    ownerId: row.owner_id,
    ownerName: row.owner_name,
    name: row.name,
    occasion: row.occasion,
    emoji: row.emoji,
    enamelColor: row.enamel_color,
    photoUrl,
    items: [...row.bag_items].sort((a, b) => a.created_at.localeCompare(b.created_at)).map(toItem),
    createdAt: row.created_at,
    posX: row.pos_x,
    posY: row.pos_y,
    rotation: row.rotation,
    z: Number(row.z),
    movedByName: row.moved_by_name,
  };
}

function fail(error: { message: string } | null, context: string): asserts error is null {
  if (error) throw new Error(`${context}: ${error.message}`);
}

export function createSupabaseRepository(): WallRepository {
  // Create the client lazily, in the browser only: server rendering must not open realtime sockets.
  let client: ReturnType<typeof getSupabase> | null = null;
  const db = () => (client ??= getSupabase());
  // Signed URLs are cached so realtime refreshes don't re-sign every photo.
  const signedUrls = new Map<string, { url: string; expiresAt: number }>();

  async function signPhotos(paths: string[]) {
    const now = Date.now();
    const missing = paths.filter((path) => (signedUrls.get(path)?.expiresAt ?? 0) < now + 5 * 60_000);
    if (missing.length) {
      const { data, error } = await db().storage.from(photoBucket).createSignedUrls(missing, signedUrlSeconds);
      fail(error, "Could not load bag photos");
      for (const entry of data ?? []) {
        if (entry.path && entry.signedUrl) {
          signedUrls.set(entry.path, { url: entry.signedUrl, expiresAt: now + signedUrlSeconds * 1000 });
        }
      }
    }
  }

  return {
    mode: "supabase",

    async createWall(wallName, displayName) {
      await ensureAnonSession();
      const { data, error } = await db().rpc("create_wall", { wall_name: wallName, display_name: displayName });
      fail(error, "Could not create the wall");
      return data as string;
    },

    async joinWall(slug, displayName) {
      await ensureAnonSession();
      const { error } = await db().rpc("join_wall", { wall_slug: slug, display_name: displayName });
      fail(error, "Could not join the wall");
    },

    async loadWall(slug): Promise<WallLoadResult> {
      const currentUserId = await ensureAnonSession();
      const { data: wall, error } = await db().from("walls").select("id, slug, name").eq("slug", slug).maybeSingle();
      fail(error, "Could not load the wall");
      // RLS hides walls you have not joined, so "not found" means "join first".
      if (!wall) return { status: "needs-join" };

      const [{ data: bagRows, error: bagError }, { data: memberRows, error: memberError }] = await Promise.all([
        db()
          .from("bags")
          .select("*, bag_items(*)")
          .eq("wall_id", wall.id)
          .order("created_at", { ascending: false }),
        db().from("wall_members").select("user_id, display_name").eq("wall_id", wall.id),
      ]);
      fail(bagError, "Could not load bags");
      fail(memberError, "Could not load members");

      const rows = (bagRows ?? []) as BagRow[];
      await signPhotos(rows.flatMap((row) => (row.photo_path ? [row.photo_path] : [])));

      return {
        status: "ready",
        snapshot: {
          wall,
          currentUserId,
          members: (memberRows ?? []).map((m) => ({ userId: m.user_id, displayName: m.display_name })),
          bags: rows.map((row) => toBag(row, row.photo_path ? (signedUrls.get(row.photo_path)?.url ?? null) : null)),
        },
      };
    },

    async addBag(wallId, ownerName, input) {
      const userId = await ensureAnonSession();
      const bagId = crypto.randomUUID();
      let photoPath: string | null = null;

      if (input.photo) {
        photoPath = `${wallId}/${userId}/${bagId}.png`;
        const { error } = await db().storage
          .from(photoBucket)
          .upload(photoPath, input.photo, { contentType: "image/png", upsert: true });
        fail(error, "Could not upload the bag photo");
      }

      const { data, error } = await db()
        .from("bags")
        .insert({
          id: bagId,
          wall_id: wallId,
          owner_name: ownerName,
          name: input.name,
          occasion: input.occasion,
          emoji: input.emoji,
          enamel_color: input.enamelColor,
          photo_path: photoPath,
          pos_x: input.position.posX,
          pos_y: input.position.posY,
          rotation: input.position.rotation,
        })
        .select("*, bag_items(*)")
        .single();
      fail(error, "Could not save the bag");

      let itemRows: BagItemRow[] = [];
      if (input.itemNames.length) {
        const { data: inserted, error: itemError } = await db()
          .from("bag_items")
          .insert(input.itemNames.map((name) => ({ bag_id: bagId, name, added_by_name: ownerName })))
          .select();
        fail(itemError, "Could not save the items");
        itemRows = (inserted ?? []) as BagItemRow[];
      }

      if (photoPath) await signPhotos([photoPath]);
      return toBag({ ...(data as BagRow), bag_items: itemRows }, photoPath ? (signedUrls.get(photoPath)?.url ?? null) : null);
    },

    async removeBag(bag) {
      const { data } = await db().from("bags").select("photo_path").eq("id", bag.id).maybeSingle();
      const { error } = await db().from("bags").delete().eq("id", bag.id);
      fail(error, "Could not remove the bag");
      if (data?.photo_path) await db().storage.from(photoBucket).remove([data.photo_path]);
    },

    async addItem(bagId, name, addedByName) {
      const { data, error } = await db()
        .from("bag_items")
        .insert({ bag_id: bagId, name, added_by_name: addedByName })
        .select()
        .single();
      fail(error, "Could not add the item");
      return toItem(data as BagItemRow);
    },

    async setItemPacked(itemId, packed) {
      const { error } = await db().from("bag_items").update({ packed }).eq("id", itemId);
      fail(error, "Could not update the item");
    },

    async moveBag(bagId, position) {
      const { error } = await db().rpc("move_bag", {
        target_bag_id: bagId,
        x: position.posX,
        y: position.posY,
        tilt: position.rotation,
      });
      fail(error, "Could not move the bag");
    },

    connect(wallId, me, handlers) {
      // One channel per wall carries Presence (who's here), Broadcast (cursors, drags:
      // fast and never stored) and Postgres Changes (persisted rows, filtered by RLS).
      const channel: RealtimeChannel = db().channel(`wall:${wallId}`, {
        config: { broadcast: { self: false }, presence: { key: me.userId } },
      });

      channel
        .on("presence", { event: "sync" }, () => {
          const state = channel.presenceState<LivePeer>();
          const peers = Object.values(state)
            .map((metas) => metas[0])
            .filter((peer): peer is LivePeer & { presence_ref: string } => Boolean(peer?.userId));
          handlers.onPeers(peers.map(({ userId, displayName, color }) => ({ userId, displayName, color })));
        })
        .on("presence", { event: "leave" }, ({ key }) => handlers.onCursor({ userId: key, gone: true }))
        .on("broadcast", { event: "cursor" }, ({ payload }) => handlers.onCursor(payload as LiveCursor))
        .on("broadcast", { event: "cursor-hide" }, ({ payload }) =>
          handlers.onCursor({ userId: (payload as { userId: string }).userId, gone: true }),
        )
        .on("broadcast", { event: "drag" }, ({ payload }) => handlers.onDrag(payload as LiveDrag))
        .on("broadcast", { event: "drag-end" }, ({ payload }) => {
          const { bagId, userId } = payload as { bagId: string; userId: string };
          handlers.onDragEnd(bagId, userId);
        })
        .on("postgres_changes", { event: "*", schema: "public", table: "bags", filter: `wall_id=eq.${wallId}` }, handlers.onDataChange)
        // bag_items has no wall_id column; RLS limits events to walls this user belongs to.
        .on("postgres_changes", { event: "*", schema: "public", table: "bag_items" }, handlers.onDataChange)
        .on("postgres_changes", { event: "*", schema: "public", table: "wall_members", filter: `wall_id=eq.${wallId}` }, handlers.onDataChange)
        .subscribe((status) => {
          if (status === "SUBSCRIBED") void channel.track(me);
        });

      const send = (event: string, payload: object) => {
        void channel.send({ type: "broadcast", event, payload });
      };
      const sendCursor = throttle((x: number, y: number) => send("cursor", { userId: me.userId, x, y }));
      const sendDrag = throttle((drag: LiveDrag) => send("drag", drag));

      return {
        sendCursor,
        hideCursor: () => send("cursor-hide", { userId: me.userId }),
        sendDrag,
        sendDragEnd: (bagId) => send("drag-end", { bagId, userId: me.userId }),
        leave: () => {
          void channel.untrack();
          void db().removeChannel(channel);
        },
      };
    },
  };
}

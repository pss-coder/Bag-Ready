"use client";

import { ensureAnonSession, getSupabase } from "@/lib/supabase/client";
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
  };
}

function fail(error: { message: string } | null, context: string): asserts error is null {
  if (error) throw new Error(`${context}: ${error.message}`);
}

export function createSupabaseRepository(): WallRepository {
  const supabase = getSupabase();
  // Signed URLs are cached so realtime refreshes don't re-sign every photo.
  const signedUrls = new Map<string, { url: string; expiresAt: number }>();

  async function signPhotos(paths: string[]) {
    const now = Date.now();
    const missing = paths.filter((path) => (signedUrls.get(path)?.expiresAt ?? 0) < now + 5 * 60_000);
    if (missing.length) {
      const { data, error } = await supabase.storage.from(photoBucket).createSignedUrls(missing, signedUrlSeconds);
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
      const { data, error } = await supabase.rpc("create_wall", { wall_name: wallName, display_name: displayName });
      fail(error, "Could not create the wall");
      return data as string;
    },

    async joinWall(slug, displayName) {
      await ensureAnonSession();
      const { error } = await supabase.rpc("join_wall", { wall_slug: slug, display_name: displayName });
      fail(error, "Could not join the wall");
    },

    async loadWall(slug): Promise<WallLoadResult> {
      const currentUserId = await ensureAnonSession();
      const { data: wall, error } = await supabase.from("walls").select("id, slug, name").eq("slug", slug).maybeSingle();
      fail(error, "Could not load the wall");
      // RLS hides walls you have not joined, so "not found" means "join first".
      if (!wall) return { status: "needs-join" };

      const [{ data: bagRows, error: bagError }, { data: memberRows, error: memberError }] = await Promise.all([
        supabase
          .from("bags")
          .select("*, bag_items(*)")
          .eq("wall_id", wall.id)
          .order("created_at", { ascending: false }),
        supabase.from("wall_members").select("user_id, display_name").eq("wall_id", wall.id),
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
        const { error } = await supabase.storage
          .from(photoBucket)
          .upload(photoPath, input.photo, { contentType: "image/png", upsert: true });
        fail(error, "Could not upload the bag photo");
      }

      const { data, error } = await supabase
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
        })
        .select("*, bag_items(*)")
        .single();
      fail(error, "Could not save the bag");

      let itemRows: BagItemRow[] = [];
      if (input.itemNames.length) {
        const { data: inserted, error: itemError } = await supabase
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
      const { data } = await supabase.from("bags").select("photo_path").eq("id", bag.id).maybeSingle();
      const { error } = await supabase.from("bags").delete().eq("id", bag.id);
      fail(error, "Could not remove the bag");
      if (data?.photo_path) await supabase.storage.from(photoBucket).remove([data.photo_path]);
    },

    async addItem(bagId, name, addedByName) {
      const { data, error } = await supabase
        .from("bag_items")
        .insert({ bag_id: bagId, name, added_by_name: addedByName })
        .select()
        .single();
      fail(error, "Could not add the item");
      return toItem(data as BagItemRow);
    },

    async setItemPacked(itemId, packed) {
      const { error } = await supabase.from("bag_items").update({ packed }).eq("id", itemId);
      fail(error, "Could not update the item");
    },

    subscribe(wallId, onChange) {
      const channel = supabase
        .channel(`wall:${wallId}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "bags", filter: `wall_id=eq.${wallId}` }, onChange)
        // bag_items has no wall_id; RLS limits events to walls this user belongs to.
        .on("postgres_changes", { event: "*", schema: "public", table: "bag_items" }, onChange)
        .on("postgres_changes", { event: "*", schema: "public", table: "wall_members", filter: `wall_id=eq.${wallId}` }, onChange)
        .subscribe();
      return () => {
        void supabase.removeChannel(channel);
      };
    },
  };
}

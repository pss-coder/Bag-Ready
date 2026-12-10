// wall-preview: public summary of a bag wall for share-link previews.
//
// GET /functions/v1/wall-preview?slug=<slug>  (apikey: publishable key)
//
// Runs with the service role inside Supabase so it can read a wall the caller has
// not joined yet. It returns only what an invitee would see on the join screen and
// short-lived (10 min) signed sticker URLs. Signed URLs embed the object path
// (wall id / anonymous user id); no other ids or member data are returned.
import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

type PreviewBag = {
  occasion: "work" | "outing" | "travel" | "family";
  enamel_color: string;
  emoji: string;
  photo_path: string | null;
};

type WallPreviewRow = {
  name: string;
  bag_count: number;
  member_count: number;
  created_by_name: string | null;
  bags: PreviewBag[];
};

const slugPattern = /^[a-z0-9]{4,32}$/;
const signedUrlSeconds = 60 * 10;

export default {
  fetch: withSupabase({ auth: ["publishable", "secret"] }, async (req, ctx) => {
    if (req.method !== "GET") {
      return Response.json({ error: "Method not allowed" }, { status: 405 });
    }

    const slug = new URL(req.url).searchParams.get("slug") ?? "";
    if (!slugPattern.test(slug)) {
      return Response.json({ error: "Invalid slug" }, { status: 400 });
    }

    const { data, error } = await ctx.supabaseAdmin.rpc("wall_preview", { wall_slug: slug });
    if (error) {
      console.error("wall_preview failed", error.message);
      return Response.json({ error: "Could not load wall" }, { status: 500 });
    }
    if (!data) {
      return Response.json({ error: "Wall not found" }, { status: 404 });
    }

    const preview = data as WallPreviewRow;
    const paths = preview.bags.flatMap((bag) => (bag.photo_path ? [bag.photo_path] : []));
    const signed = new Map<string, string>();
    if (paths.length) {
      const { data: urls } = await ctx.supabaseAdmin.storage
        .from("bag-photos")
        .createSignedUrls(paths, signedUrlSeconds);
      for (const entry of urls ?? []) {
        if (entry.path && entry.signedUrl) signed.set(entry.path, entry.signedUrl);
      }
    }

    return Response.json(
      {
        name: preview.name,
        bagCount: preview.bag_count,
        memberCount: preview.member_count,
        createdByName: preview.created_by_name,
        bags: preview.bags.map((bag) => ({
          occasion: bag.occasion,
          enamelColor: bag.enamel_color,
          emoji: bag.emoji,
          photoUrl: bag.photo_path ? (signed.get(bag.photo_path) ?? null) : null,
        })),
      },
      { headers: { "Cache-Control": "public, max-age=300, s-maxage=300" } },
    );
  }),
};

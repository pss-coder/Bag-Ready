import type { BagOccasion, EnamelColor } from "./types";

export type WallPreview = {
  name: string;
  bagCount: number;
  memberCount: number;
  createdByName: string | null;
  bags: { occasion: BagOccasion; enamelColor: EnamelColor; emoji: string; photoUrl: string | null }[];
};

/**
 * Calls the `wall-preview` Supabase Edge Function. Works on the server (metadata, OG image)
 * and in the browser (join card). Returns null in demo mode or when the wall is unknown.
 */
export async function fetchWallPreview(slug: string): Promise<WallPreview | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  try {
    const response = await fetch(`${url}/functions/v1/wall-preview?slug=${encodeURIComponent(slug)}`, {
      headers: { apikey: key },
      next: { revalidate: 300 },
    });
    if (!response.ok) return null;
    return (await response.json()) as WallPreview;
  } catch {
    return null;
  }
}

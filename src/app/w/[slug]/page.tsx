import type { Metadata } from "next";
import { BagWallView } from "@/features/bag-walls/components/bag-wall-view";
import { fetchWallPreview } from "@/features/bag-walls/wall-preview";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const preview = await fetchWallPreview(slug);
  if (!preview) {
    return {
      title: "Join our bag wall · BagReady",
      description: "Snap your bag, list what's inside and stick it on our shared wool board.",
    };
  }
  const bags = preview.bagCount === 1 ? "1 bag" : `${preview.bagCount} bags`;
  const inviter = preview.createdByName ? `${preview.createdByName} invited you` : "You're invited";
  return {
    title: `${preview.name} · ${bags} on the board`,
    description: `${inviter} to BagReady. Snap your bag, list what's inside and stick it on the shared wool board.`,
  };
}

export default async function BagWallPage({ params }: PageProps) {
  const { slug } = await params;
  return <BagWallView slug={slug} />;
}

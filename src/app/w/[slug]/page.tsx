import type { Metadata } from "next";
import { BagWallView } from "@/features/bag-walls/components/bag-wall-view";

export const metadata: Metadata = {
  title: "Join our bag wall · BagReady",
  description: "Snap your bag, list what's inside and stick it on our shared fridge.",
};

export default async function BagWallPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BagWallView slug={slug} />;
}

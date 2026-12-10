"use client";

import { Share } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/** Native share sheet on phones; copies the link elsewhere. */
export function ShareWallButton({ title }: { title: string; slug: string }) {
  async function share() {
    const url = window.location.href;
    const shareData = { title: `${title} · BagReady`, text: "Snap your bag and stick it on our fridge 🧲", url };
    if (navigator.share && navigator.canShare?.(shareData)) {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if ((error as DOMException).name === "AbortError") return;
      }
    }
    await navigator.clipboard.writeText(url);
    toast.success("Link copied — send it to friends and family");
  }

  return (
    <Button variant="ghost" size="icon" className="text-primary hover:bg-black/5" onClick={() => void share()} aria-label="Share this wall">
      <Share className="size-[22px]" />
    </Button>
  );
}

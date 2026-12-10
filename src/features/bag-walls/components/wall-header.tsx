"use client";

import { Camera, Share } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { WallMember } from "../types";
import { MemberAvatar } from "./member-avatar";

type WallHeaderProps = {
  title: string;
  members: WallMember[];
  onAddBag: () => void;
};

async function shareWall(title: string) {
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

/** iOS-style nav bar: large title collapses into the bar on scroll. */
export function WallHeader({ title, members, onAddBag }: WallHeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-30 pt-[env(safe-area-inset-top)] transition-colors duration-200",
          scrolled
            ? "border-b border-border bg-[color-mix(in_oklab,var(--fridge-top),transparent_20%)] backdrop-blur-xl backdrop-saturate-150"
            : "border-b border-transparent",
        )}
      >
        <div className="mx-auto flex h-11 max-w-5xl items-center justify-between px-2 sm:px-6">
          <Button variant="ghost" size="icon" className="text-primary hover:bg-black/5" onClick={() => void shareWall(title)} aria-label="Share this wall">
            <Share className="size-[22px]" />
          </Button>
          <span className={cn("truncate px-2 text-body font-semibold transition-opacity", scrolled ? "opacity-100" : "opacity-0")} aria-hidden={!scrolled}>
            {title}
          </span>
          <Button variant="ghost" size="icon" className="text-primary hover:bg-black/5" onClick={onAddBag} aria-label="Snap a bag">
            <Camera className="size-[22px]" />
          </Button>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 pt-1 pb-4 sm:px-8">
        <h1 className="text-large-title font-bold tracking-tight">{title}</h1>
        <div className="mt-2 flex items-center gap-2">
          <div className="flex -space-x-1.5">
            {members.slice(0, 5).map((member) => (
              <MemberAvatar key={member.userId} name={member.displayName} className="ring-2 ring-[var(--fridge-top)]" />
            ))}
          </div>
          <p className="text-subhead text-muted-foreground">
            {members.length === 1 ? "Just you so far — share the link" : `${members.length} people on this fridge`}
          </p>
        </div>
      </div>
    </>
  );
}

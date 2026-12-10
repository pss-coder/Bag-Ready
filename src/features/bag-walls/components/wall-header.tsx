"use client";

import { Camera, LayoutGrid, Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { LivePeer } from "../live/types";
import { occasionMeta } from "../occasions";
import { isMuted, playStick, setMuted } from "../sticker-sounds";
import { type BagOccasion, bagOccasions, type WallMember } from "../types";
import { MemberAvatar } from "./member-avatar";
import { ShareWallButton } from "./share-wall-button";

type WallHeaderProps = {
  title: string;
  slug: string;
  members: WallMember[];
  peers: LivePeer[];
  filter: BagOccasion | "all";
  onFilter: (filter: BagOccasion | "all") => void;
  onTidy: () => void;
  onAddBag: () => void;
};

/** iOS-style nav bar with a collapsing large title, live presence and occasion filters. */
export function WallHeader({ title, slug, members, peers, filter, onFilter, onTidy, onAddBag }: WallHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [muted, setMutedState] = useState(false);

  useEffect(() => {
    // Read the saved preference after hydration so server and client markup match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMutedState(isMuted());
  }, []);

  function toggleSound() {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
    if (!next) playStick(0.6);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 56);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const online = new Set(peers.map((peer) => peer.userId));
  const sortedMembers = [...members].sort((a, b) => Number(online.has(b.userId)) - Number(online.has(a.userId)));

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-30 pt-[env(safe-area-inset-top)] transition-colors duration-200",
          scrolled
            ? "border-b border-border bg-[var(--chrome)] backdrop-blur-xl backdrop-saturate-150"
            : "border-b border-transparent",
        )}
      >
        <div className="mx-auto flex h-11 max-w-3xl items-center justify-between px-2 sm:px-4">
          <ShareWallButton title={title} slug={slug} />
          <span className={cn("truncate px-2 text-body font-semibold transition-opacity", scrolled ? "opacity-100" : "opacity-0")} aria-hidden={!scrolled}>
            {title}
          </span>
          <Button variant="ghost" size="icon" className="text-primary hover:bg-black/5" onClick={onAddBag} aria-label="Snap a bag">
            <Camera className="size-[22px]" />
          </Button>
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-4 pt-1 pb-3">
        <h1 className="text-large-title font-bold tracking-tight">{title}</h1>
        <div className="mt-2 flex items-center gap-2">
          <div className="flex -space-x-1.5">
            {sortedMembers.slice(0, 6).map((member) => (
              <span key={member.userId} className="relative">
                <MemberAvatar name={member.displayName} className="ring-2 ring-[var(--felt)]" />
                {online.has(member.userId) && (
                  <span className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full bg-success ring-2 ring-[var(--felt)]" aria-label="online" />
                )}
              </span>
            ))}
          </div>
          <p className="text-subhead text-muted-foreground">
            {peers.length > 1 ? `${peers.length} here now` : members.length === 1 ? "Just you — share the link" : `${members.length} on this board`}
          </p>
        </div>

        <div className="-mx-4 mt-3 flex items-center gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
          {(["all", ...bagOccasions] as const).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={filter === option}
              onClick={() => onFilter(option)}
              className={cn(
                "h-8 shrink-0 rounded-full px-3.5 text-footnote font-semibold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring",
                filter === option ? "bg-foreground text-background" : "bg-card/80 text-foreground backdrop-blur",
              )}
            >
              {option === "all" ? "All" : `${occasionMeta[option].emoji} ${occasionMeta[option].label}`}
            </button>
          ))}
          <Button variant="ghost" className="ml-auto h-8 shrink-0 rounded-full px-3 text-footnote text-primary hover:bg-black/5" onClick={onTidy}>
            <LayoutGrid className="size-4" /> Tidy
          </Button>
          <Button
            variant="ghost"
            className="size-8 shrink-0 rounded-full p-0 text-primary hover:bg-black/5"
            onClick={toggleSound}
            aria-label={muted ? "Turn sticker sounds on" : "Turn sticker sounds off"}
            aria-pressed={!muted}
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </Button>
        </div>
      </div>
    </>
  );
}

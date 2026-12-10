"use client";

import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AppHeaderProps = {
  kitCount: number;
  onCreate: () => void;
};

/** iOS-style navigation bar with a large title that collapses on scroll. */
export function AppHeader({ kitCount, onCreate }: AppHeaderProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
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
        <div className="mx-auto flex h-11 max-w-5xl items-center justify-between px-4 sm:px-8">
          <span className="w-11" aria-hidden />
          <span
            className={cn(
              "text-body font-semibold transition-opacity duration-200",
              scrolled ? "opacity-100" : "opacity-0",
            )}
            aria-hidden={!scrolled}
          >
            BagReady
          </span>
          <Button size="icon" variant="ghost" className="text-primary hover:bg-black/5" onClick={onCreate} aria-label="New bag">
            <Plus className="size-6" strokeWidth={2.25} />
          </Button>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 pt-1 pb-6 sm:px-8">
        <h1 className="text-large-title font-bold tracking-tight">BagReady</h1>
        <p className="text-subhead text-muted-foreground">
          {kitCount === 1 ? "1 bag" : `${kitCount} bags`} stuck on the fridge
        </p>
      </div>
    </>
  );
}

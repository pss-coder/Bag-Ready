"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { magnetStyles } from "../magnet-styles";
import { magnetColors, type MagnetColor, type NewPackingKit, type TravelOccasion, travelOccasions } from "../types";

const bagEmojis = ["🧳", "🎒", "🏖️", "🏔️", "⛺️", "💼", "🎪", "✈️", "🚲", "📷", "🎿", "🌴"];

const occasionEmoji: Record<TravelOccasion, string> = {
  Beach: "🏖️",
  Mountains: "🏔️",
  City: "🏙️",
  Business: "💼",
  Festival: "🎪",
  Camping: "⛺️",
  Weekend: "🧳",
};

type NewBagSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (kit: NewPackingKit) => void;
};

export function NewBagSheet({ open, onOpenChange, onCreate }: NewBagSheetProps) {
  const [name, setName] = useState("");
  const [travelOccasion, setTravelOccasion] = useState<TravelOccasion>("Weekend");
  const [emoji, setEmoji] = useState("🧳");
  const [magnetColor, setMagnetColor] = useState<MagnetColor>("teal");
  const [itemText, setItemText] = useState("");

  const canSubmit = name.trim().length > 0;

  function reset() {
    setName("");
    setTravelOccasion("Weekend");
    setEmoji("🧳");
    setMagnetColor("teal");
    setItemText("");
  }

  function pickOccasion(occasion: TravelOccasion) {
    setTravelOccasion(occasion);
    setEmoji(occasionEmoji[occasion]);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) return;
    const itemNames = itemText
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);
    onCreate({ name, travelOccasion, emoji, magnetColor, itemNames });
    reset();
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[94dvh]">
        <form onSubmit={submit} className="mx-auto flex min-h-0 w-full max-w-lg flex-1 flex-col">
          <DrawerHeader className="grid grid-cols-[1fr_auto_1fr] items-center px-2 pt-1 pb-2 md:text-center">
            <DrawerClose asChild>
              <Button type="button" variant="ghost" className="justify-self-start font-normal text-primary hover:bg-transparent">
                Cancel
              </Button>
            </DrawerClose>
            <DrawerTitle className="text-body font-semibold">New Bag</DrawerTitle>
            <Button
              type="submit"
              variant="ghost"
              disabled={!canSubmit}
              className="justify-self-end text-primary hover:bg-transparent"
            >
              Add
            </Button>
            <DrawerDescription className="sr-only">Create a packing kit and stick it on your fridge.</DrawerDescription>
          </DrawerHeader>

          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-4">
            {/* Live magnet preview */}
            <div className="flex justify-center pt-2">
              <div className="w-32 -rotate-2 rounded-[14px] bg-card p-2 pb-3 shadow-[0_8px_20px_-6px_rgb(0_0_0/0.25)]">
                <div className={cn("grid aspect-[4/3] place-items-center rounded-[10px] text-4xl", magnetStyles[magnetColor].card)}>
                  {emoji}
                </div>
                <p className="mt-2 truncate px-1 text-footnote font-semibold">{name.trim() || "Untitled bag"}</p>
              </div>
            </div>

            <section className="space-y-1.5">
              <Label htmlFor="bag-name" className="px-4 text-footnote font-normal text-muted-foreground uppercase">
                Name
              </Label>
              <Input
                id="bag-name"
                autoComplete="off"
                enterKeyHint="done"
                placeholder="Lake house weekend"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </section>

            <fieldset className="space-y-1.5">
              <legend className="mb-1.5 px-4 text-footnote text-muted-foreground uppercase">Occasion</legend>
              <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
                {travelOccasions.map((occasion) => (
                  <button
                    key={occasion}
                    type="button"
                    onClick={() => pickOccasion(occasion)}
                    aria-pressed={travelOccasion === occasion}
                    className={cn(
                      "h-9 shrink-0 rounded-full px-4 text-subhead font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
                      travelOccasion === occasion ? "bg-primary text-primary-foreground" : "bg-card text-foreground",
                    )}
                  >
                    {occasion}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-1.5">
              <legend className="mb-1.5 px-4 text-footnote text-muted-foreground uppercase">Icon</legend>
              <div className="grid grid-cols-6 gap-1 rounded-[10px] bg-card p-2">
                {bagEmojis.map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setEmoji(option)}
                    aria-label={`Icon ${option}`}
                    aria-pressed={emoji === option}
                    className={cn(
                      "grid aspect-square min-h-11 place-items-center rounded-lg text-2xl transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
                      emoji === option ? "bg-primary/15 ring-2 ring-primary" : "hover:bg-muted",
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset className="space-y-1.5">
              <legend className="mb-1.5 px-4 text-footnote text-muted-foreground uppercase">Magnet color</legend>
              <div className="flex justify-between rounded-[10px] bg-card px-3 py-2">
                {magnetColors.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setMagnetColor(color)}
                    aria-label={magnetStyles[color].label}
                    aria-pressed={magnetColor === color}
                    className="grid size-11 place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    <span
                      className={cn(
                        "magnet-pin size-7 rounded-full transition-transform",
                        magnetStyles[color].pin,
                        magnetColor === color && "scale-110 ring-2 ring-foreground/70 ring-offset-2 ring-offset-card",
                      )}
                    />
                  </button>
                ))}
              </div>
            </fieldset>

            <section className="space-y-1.5">
              <Label htmlFor="bag-items" className="px-4 text-footnote font-normal text-muted-foreground uppercase">
                What&apos;s going in?
              </Label>
              <Textarea
                id="bag-items"
                rows={3}
                placeholder={"Sunglasses\nSunscreen\nA good book"}
                value={itemText}
                onChange={(event) => setItemText(event.target.value)}
              />
              <p className="px-4 text-footnote text-muted-foreground">One item per line. You can add more later.</p>
            </section>
          </div>

          <div className="safe-bottom border-t border-border bg-popover/90 px-4 pt-3 backdrop-blur-xl">
            <Button type="submit" size="lg" className="w-full" disabled={!canSubmit}>
              Stick on Fridge
            </Button>
          </div>
        </form>
      </DrawerContent>
    </Drawer>
  );
}

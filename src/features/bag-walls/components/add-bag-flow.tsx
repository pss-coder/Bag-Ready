"use client";

import { Camera, ChevronLeft, ImageIcon, Plus, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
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
import { cn } from "@/lib/utils";
import { type CutoutProgress, cutOutBag, squareCrop } from "../cutout";
import { occasionMeta, parseItemNames } from "../occasions";
import { type BagOccasion, bagOccasions, type EnamelColor, enamelColors, type NewBag } from "../types";
import { EnamelPin } from "./enamel-pin";
import { enamelSwatch } from "./pin-shapes";

type Step = "snap" | "cutting" | "details" | "items";

type AddBagFlowProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (bag: Omit<NewBag, "position">) => Promise<void>;
};

export function AddBagFlow({ open, onOpenChange, onSubmit }: AddBagFlowProps) {
  const [step, setStep] = useState<Step>("snap");
  const [progress, setProgress] = useState<CutoutProgress | null>(null);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [occasion, setOccasion] = useState<BagOccasion>("work");
  const [enamelColor, setEnamelColor] = useState<EnamelColor>(occasionMeta.work.defaultColor);
  const [name, setName] = useState("");
  const [items, setItems] = useState<string[]>([]);
  const [draftItem, setDraftItem] = useState("");
  const [saving, setSaving] = useState(false);
  const cameraInput = useRef<HTMLInputElement>(null);
  const libraryInput = useRef<HTMLInputElement>(null);

  const photoUrl = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  useEffect(() => () => {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
  }, [photoUrl]);

  function reset() {
    setStep("snap");
    setProgress(null);
    setPhoto(null);
    setOccasion("work");
    setEnamelColor(occasionMeta.work.defaultColor);
    setName("");
    setItems([]);
    setDraftItem("");
    setSaving(false);
  }

  function handleOpenChange(next: boolean) {
    if (!next && saving) return;
    onOpenChange(next);
    if (!next) window.setTimeout(reset, 300);
  }

  async function handlePhoto(file: File | undefined) {
    if (!file) return;
    setStep("cutting");
    setProgress({ stage: "cutting", fraction: 0 });
    try {
      setPhoto(await cutOutBag(file, setProgress));
    } catch (error) {
      console.error(error);
      toast("Couldn't find the bag's edges, so we kept the whole photo.");
      setPhoto(await squareCrop(file));
    }
    setStep("details");
  }

  function pickOccasion(next: BagOccasion) {
    setOccasion(next);
    setEnamelColor(occasionMeta[next].defaultColor);
  }

  function addDraftItems(text = draftItem) {
    const parsed = parseItemNames(text);
    if (!parsed.length) return;
    setItems((current) => parseItemNames([...current, ...parsed].join("\n")));
    setDraftItem("");
  }

  function toggleSuggestion(item: string) {
    setItems((current) => (current.includes(item) ? current.filter((i) => i !== item) : [...current, item]));
  }

  async function submit() {
    const pending = parseItemNames(draftItem);
    const itemNames = parseItemNames([...items, ...pending].join("\n"));
    setSaving(true);
    try {
      await onSubmit({
        name: name.trim() || `${occasionMeta[occasion].label} bag`,
        occasion,
        emoji: occasionMeta[occasion].emoji,
        enamelColor,
        photo,
        itemNames,
      });
      onOpenChange(false);
      window.setTimeout(reset, 300);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not stick your bag on the fridge");
      setSaving(false);
    }
  }

  const meta = occasionMeta[occasion];
  const titles: Record<Step, string> = {
    snap: "Snap Your Bag",
    cutting: "Cutting It Out",
    details: "Mint Your Pin",
    items: "What's Inside?",
  };

  return (
    <Drawer open={open} onOpenChange={handleOpenChange} repositionInputs={false}>
      <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[94dvh]">
        <div className="mx-auto flex min-h-0 w-full max-w-lg flex-1 flex-col">
          <DrawerHeader className="grid grid-cols-[1fr_auto_1fr] items-center px-2 pt-1 pb-2 md:text-center">
            {step === "items" ? (
              <Button variant="ghost" className="justify-self-start px-2 font-normal text-primary hover:bg-transparent" onClick={() => setStep("details")}>
                <ChevronLeft className="size-6" /> Back
              </Button>
            ) : (
              <DrawerClose asChild>
                <Button variant="ghost" className="justify-self-start font-normal text-primary hover:bg-transparent" disabled={saving}>
                  Cancel
                </Button>
              </DrawerClose>
            )}
            <DrawerTitle className="text-body font-semibold">{titles[step]}</DrawerTitle>
            <span />
            <DrawerDescription className="sr-only">
              Take a photo of your bag, choose what it&apos;s for and list what&apos;s inside.
            </DrawerDescription>
          </DrawerHeader>

          <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden onChange={(e) => handlePhoto(e.target.files?.[0])} />
          <input ref={libraryInput} type="file" accept="image/*" hidden onChange={(e) => handlePhoto(e.target.files?.[0])} />

          {step === "snap" && (
            <div className="flex flex-1 flex-col items-center gap-6 px-6 pt-4 pb-2 text-center">
              <div className="grid size-40 place-items-center rounded-full bg-card shadow-[inset_0_2px_8px_rgb(0_0_0/0.08)]">
                <Camera className="size-16 text-primary" strokeWidth={1.5} />
              </div>
              <div className="space-y-1.5">
                <p className="text-title-3 font-semibold">Lay your bag down and snap it</p>
                <p className="text-subhead text-muted-foreground">
                  We&apos;ll cut it out right on your phone and mint it into a pin for the fridge.
                </p>
              </div>
              <div className="safe-bottom mt-auto flex w-full flex-col gap-2">
                <Button size="lg" className="w-full" onClick={() => cameraInput.current?.click()}>
                  <Camera className="size-5" /> Take Photo
                </Button>
                <Button size="lg" variant="ghost" className="w-full text-primary hover:bg-muted" onClick={() => libraryInput.current?.click()}>
                  <ImageIcon className="size-5" /> Choose from Library
                </Button>
              </div>
            </div>
          )}

          {step === "cutting" && (
            <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 pt-6 pb-16 text-center" aria-live="polite">
              <div className="relative grid size-40 place-items-center">
                <div className="absolute inset-0 animate-spin rounded-full border-4 border-primary/15 border-t-primary [animation-duration:1.2s]" />
                <Sparkles className="size-12 text-primary" />
              </div>
              <div className="space-y-1">
                <p className="text-body font-semibold">
                  {progress?.stage === "downloading" ? "Getting the scissors ready…" : "Cutting out your bag…"}
                </p>
                <p className="text-footnote text-muted-foreground">
                  {progress?.stage === "downloading"
                    ? `First time only · ${Math.round((progress.fraction ?? 0) * 100)}%`
                    : "This happens on your device — your photo stays private."}
                </p>
              </div>
            </div>
          )}

          {step === "details" && (
            <>
              <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-4">
                <div className="mx-auto w-44 pt-2">
                  <EnamelPin occasion={occasion} enamelColor={enamelColor} photoUrl={photoUrl} emoji={meta.emoji} motion="spin" draggable />
                </div>

                <fieldset>
                  <legend className="mb-1.5 px-4 text-footnote text-muted-foreground uppercase">This bag is for</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {bagOccasions.map((option) => (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={occasion === option}
                        onClick={() => pickOccasion(option)}
                        className={cn(
                          "flex min-h-14 flex-col items-start justify-center rounded-[12px] bg-card px-3.5 py-2 text-left outline-none transition-shadow focus-visible:ring-3 focus-visible:ring-ring",
                          occasion === option && "ring-2 ring-primary",
                        )}
                      >
                        <span className="text-body font-semibold">
                          {occasionMeta[option].emoji} {occasionMeta[option].label}
                        </span>
                        <span className="text-caption text-muted-foreground">{occasionMeta[option].tagline}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <section className="space-y-1.5">
                  <label htmlFor="bag-name" className="px-4 text-footnote text-muted-foreground uppercase">
                    Name
                  </label>
                  <Input
                    id="bag-name"
                    autoComplete="off"
                    enterKeyHint="next"
                    placeholder={`My ${meta.label.toLowerCase()} bag`}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </section>

                <fieldset>
                  <legend className="mb-1.5 px-4 text-footnote text-muted-foreground uppercase">Enamel</legend>
                  <div className="flex justify-between rounded-[12px] bg-card px-2 py-1.5">
                    {enamelColors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        aria-label={`${color} enamel`}
                        aria-pressed={enamelColor === color}
                        onClick={() => setEnamelColor(color)}
                        className="grid size-11 place-items-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring"
                      >
                        <span
                          className={cn(
                            "size-7 rounded-full border-2 border-[#c9a24a] transition-transform",
                            enamelColor === color && "scale-110 ring-2 ring-foreground/70 ring-offset-2 ring-offset-card",
                          )}
                          style={{ backgroundColor: enamelSwatch[color] }}
                        />
                      </button>
                    ))}
                  </div>
                </fieldset>
              </div>
              <div className="safe-bottom border-t border-border px-4 pt-3">
                <Button size="lg" className="w-full" onClick={() => setStep("items")}>
                  Next: What&apos;s Inside?
                </Button>
              </div>
            </>
          )}

          {step === "items" && (
            <>
              <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-4">
                <div className="flex items-center gap-3 px-1">
                  <div className="w-16 shrink-0">
                    <EnamelPin occasion={occasion} enamelColor={enamelColor} photoUrl={photoUrl} emoji={meta.emoji} />
                  </div>
                  <p className="text-subhead text-muted-foreground">
                    {occasion === "family"
                      ? "Start the list — everyone on the wall can add to the family bag."
                      : "List what lives in this bag so you can grab it and go."}
                  </p>
                </div>

                <section>
                  <h3 className="mb-1.5 px-4 text-footnote text-muted-foreground uppercase">Suggestions</h3>
                  <div className="flex flex-wrap gap-2">
                    {meta.suggestions.map((item) => {
                      const selected = items.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => toggleSuggestion(item)}
                          className={cn(
                            "h-9 rounded-full px-3.5 text-subhead font-medium outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring",
                            selected ? "bg-primary text-primary-foreground" : "bg-card",
                          )}
                        >
                          {selected ? "✓ " : "+ "}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section>
                  <h3 className="mb-1.5 px-4 text-footnote text-muted-foreground uppercase">In this bag · {items.length}</h3>
                  <ul className="overflow-hidden rounded-[12px] bg-card">
                    {items.map((item) => (
                      <li key={item} className="flex min-h-11 items-center justify-between border-b-[0.5px] border-border pl-4">
                        <span className="text-body">{item}</span>
                        <button
                          type="button"
                          aria-label={`Remove ${item}`}
                          onClick={() => setItems((current) => current.filter((i) => i !== item))}
                          className="grid size-11 place-items-center text-muted-foreground"
                        >
                          <X className="size-4" />
                        </button>
                      </li>
                    ))}
                    <li>
                      <form
                        className="flex min-h-11 items-center gap-3 pl-4"
                        onSubmit={(event) => {
                          event.preventDefault();
                          addDraftItems();
                        }}
                      >
                        <Plus className="size-[22px] text-primary" aria-hidden />
                        <input
                          aria-label="Add an item"
                          placeholder="Add an item"
                          enterKeyHint="done"
                          value={draftItem}
                          onChange={(event) => setDraftItem(event.target.value)}
                          className="h-11 flex-1 bg-transparent pr-4 text-body outline-none placeholder:text-primary"
                        />
                      </form>
                    </li>
                  </ul>
                </section>
              </div>
              <div className="safe-bottom border-t border-border px-4 pt-3">
                <Button size="lg" className="w-full" onClick={submit} disabled={saving}>
                  {saving ? "Sticking…" : "Stick on Fridge"}
                </Button>
              </div>
            </>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

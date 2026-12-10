"use client";

import { Plus, Trash2 } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import { magnetStyles } from "../magnet-styles";
import type { PackingKit } from "../types";

type KitDetailSheetProps = {
  kit: PackingKit | null;
  onOpenChange: (open: boolean) => void;
  onToggleItem: (kitId: string, itemId: string) => void;
  onAddItem: (kitId: string, name: string) => void;
  onRemove: (kitId: string) => void;
};

export function KitDetailSheet({ kit, onOpenChange, onToggleItem, onAddItem, onRemove }: KitDetailSheetProps) {
  const [newItem, setNewItem] = useState("");

  function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!kit || !newItem.trim()) return;
    onAddItem(kit.id, newItem);
    setNewItem("");
  }

  const packed = kit?.items.filter((item) => item.packed).length ?? 0;
  const total = kit?.items.length ?? 0;

  return (
    <Drawer open={kit !== null} onOpenChange={onOpenChange}>
      <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[94dvh]">
        {kit && (
          <div className="mx-auto flex min-h-0 w-full max-w-lg flex-1 flex-col">
            <DrawerHeader className="grid grid-cols-[1fr_auto_1fr] items-center px-2 pt-1 pb-0 md:text-center">
              <span />
              <span />
              <DrawerClose asChild>
                <Button variant="ghost" className="justify-self-end text-primary hover:bg-transparent">
                  Done
                </Button>
              </DrawerClose>
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-4">
              <div className="flex items-center gap-4 px-1">
                <div className={cn("grid size-20 shrink-0 place-items-center rounded-[18px] text-5xl", magnetStyles[kit.magnetColor].card)}>
                  {kit.emoji}
                </div>
                <div className="min-w-0">
                  <DrawerTitle className="text-title-2 font-bold tracking-tight">{kit.name}</DrawerTitle>
                  <DrawerDescription className="text-subhead">
                    {kit.travelOccasion} · {packed} of {total} packed
                  </DrawerDescription>
                </div>
              </div>

              <section>
                <h3 className="mb-1.5 px-4 text-footnote text-muted-foreground uppercase">Packing list</h3>
                <ul className="overflow-hidden rounded-[10px] bg-card">
                  {kit.items.map((item) => (
                    <li key={item.id} className="border-b border-border pl-4 last:border-b-0 [&:not(:last-child)]:border-b-[0.5px]">
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 py-2.5 pr-4">
                        <Checkbox checked={item.packed} onCheckedChange={() => onToggleItem(kit.id, item.id)} />
                        <span className={cn("text-body transition-colors", item.packed && "text-muted-foreground line-through")}>
                          {item.name}
                        </span>
                      </label>
                    </li>
                  ))}
                  <li className={cn(kit.items.length > 0 && "border-t-[0.5px] border-border")}>
                    <form onSubmit={addItem} className="flex min-h-11 items-center gap-3 pl-4">
                      <Plus className="size-[22px] text-primary" aria-hidden />
                      <input
                        aria-label="Add item"
                        placeholder="Add item"
                        enterKeyHint="done"
                        value={newItem}
                        onChange={(event) => setNewItem(event.target.value)}
                        className="h-11 flex-1 bg-transparent pr-4 text-body outline-none placeholder:text-primary"
                      />
                    </form>
                  </li>
                </ul>
              </section>

              <Button
                variant="ghost"
                className="w-full bg-card text-destructive hover:bg-card hover:text-destructive"
                onClick={() => onRemove(kit.id)}
              >
                <Trash2 /> Remove from Fridge
              </Button>
            </div>
            <div className="safe-bottom" />
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}

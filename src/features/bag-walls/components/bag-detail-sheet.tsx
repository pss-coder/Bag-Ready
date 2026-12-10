"use client";

import { Lock, Plus, Trash2, Users } from "lucide-react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";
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
import { occasionMeta } from "../occasions";
import type { Bag } from "../types";
import { EnamelPin } from "./enamel-pin";

type BagDetailSheetProps = {
  bag: Bag | null;
  currentUserId: string;
  onOpenChange: (open: boolean) => void;
  onToggleItem: (bagId: string, itemId: string, packed: boolean) => Promise<void>;
  onAddItem: (bagId: string, name: string) => Promise<void>;
  onRemove: (bag: Bag) => Promise<void>;
};

export function BagDetailSheet({ bag, currentUserId, onOpenChange, onToggleItem, onAddItem, onRemove }: BagDetailSheetProps) {
  const [newItem, setNewItem] = useState("");

  const isOwner = bag?.ownerId === currentUserId;
  const isFamily = bag?.occasion === "family";
  const canEdit = isOwner || isFamily;
  const packed = bag?.items.filter((item) => item.packed).length ?? 0;
  const total = bag?.items.length ?? 0;

  async function run(action: () => Promise<void>) {
    try {
      await action();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    }
  }

  function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bag || !newItem.trim()) return;
    const name = newItem;
    setNewItem("");
    void run(() => onAddItem(bag.id, name));
  }

  return (
    <Drawer open={bag !== null} onOpenChange={onOpenChange}>
      <DrawerContent className="data-[vaul-drawer-direction=bottom]:max-h-[94dvh]">
        {bag && (
          <div className="mx-auto flex min-h-0 w-full max-w-lg flex-1 flex-col">
            <DrawerHeader className="flex flex-row justify-end px-2 pt-1 pb-0">
              <DrawerClose asChild>
                <Button variant="ghost" className="text-primary hover:bg-transparent">
                  Done
                </Button>
              </DrawerClose>
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-4">
              <div className="flex flex-col items-center text-center">
                <div className="w-48">
                  <EnamelPin
                    occasion={bag.occasion}
                    enamelColor={bag.enamelColor}
                    photoUrl={bag.photoUrl}
                    emoji={bag.emoji}
                    ownerName={isFamily ? "The family" : bag.ownerName}
                    itemCount={total}
                    motion="spin"
                    draggable
                  />
                </div>
                <p className="mt-1 text-caption text-muted-foreground">Drag the pin to turn it</p>
                <DrawerTitle className="mt-3 text-title-2 font-bold tracking-tight">{bag.name}</DrawerTitle>
                <DrawerDescription className="text-subhead">
                  {occasionMeta[bag.occasion].label} · {isFamily ? "shared by everyone" : `${bag.ownerName}'s bag`} · {packed} of {total} packed
                </DrawerDescription>
              </div>

              <section>
                <h3 className="mb-1.5 flex items-center gap-1.5 px-4 text-footnote text-muted-foreground uppercase">
                  {isFamily ? <Users className="size-3.5" /> : !isOwner && <Lock className="size-3.5" />}
                  {isFamily ? "Family packing list" : "What's inside"}
                </h3>
                <ul className="overflow-hidden rounded-[12px] bg-card">
                  {bag.items.map((item) => (
                    <li key={item.id} className="border-b-[0.5px] border-border pl-4 last:border-b-0">
                      <label className={cn("flex min-h-11 items-center gap-3 py-2 pr-4", canEdit && "cursor-pointer")}>
                        <Checkbox
                          checked={item.packed}
                          disabled={!canEdit}
                          onCheckedChange={(checked) => void run(() => onToggleItem(bag.id, item.id, checked === true))}
                        />
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className={cn("text-body transition-colors", item.packed && "text-muted-foreground line-through")}>{item.name}</span>
                          {isFamily && item.addedByName && (
                            <span className="text-caption text-muted-foreground">added by {item.addedByName}</span>
                          )}
                        </span>
                      </label>
                    </li>
                  ))}
                  {bag.items.length === 0 && (
                    <li className="px-4 py-3 text-subhead text-muted-foreground">Nothing listed yet.</li>
                  )}
                  {canEdit && (
                    <li className="border-t-[0.5px] border-border">
                      <form onSubmit={addItem} className="flex min-h-11 items-center gap-3 pl-4">
                        <Plus className="size-[22px] text-primary" aria-hidden />
                        <input
                          aria-label="Add item"
                          placeholder={isFamily ? "Add something for everyone" : "Add item"}
                          enterKeyHint="done"
                          value={newItem}
                          onChange={(event) => setNewItem(event.target.value)}
                          className="h-11 flex-1 bg-transparent pr-4 text-body outline-none placeholder:text-primary"
                        />
                      </form>
                    </li>
                  )}
                </ul>
                {!canEdit && (
                  <p className="mt-1.5 px-4 text-footnote text-muted-foreground">Only {bag.ownerName} can change this bag.</p>
                )}
              </section>

              {isOwner && (
                <Button
                  variant="ghost"
                  className="w-full bg-card text-destructive hover:bg-card hover:text-destructive"
                  onClick={() => void run(() => onRemove(bag))}
                >
                  <Trash2 /> Remove from Fridge
                </Button>
              )}
            </div>
            <div className="safe-bottom" />
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
}

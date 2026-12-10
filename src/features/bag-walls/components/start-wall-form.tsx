"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getWallRepository } from "../get-repository";
import { getSavedDisplayName, saveDisplayName } from "../use-bag-wall";

export function StartWallForm() {
  const router = useRouter();
  const [wallName, setWallName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const repository = getWallRepository();

  useEffect(() => {
    // Restore the remembered name after hydration so server and client markup match.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDisplayName((current) => current || getSavedDisplayName());
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!wallName.trim() || !displayName.trim()) return;
    setCreating(true);
    setError(null);
    try {
      saveDisplayName(displayName);
      const slug = await repository.createWall(wallName.trim(), displayName.trim());
      router.push(`/w/${slug}`);
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Could not create the wall");
      setCreating(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-2.5">
      <label htmlFor="wall-name" className="sr-only">Board name</label>
      <Input id="wall-name" placeholder="Board name, e.g. The Singh household" value={wallName} onChange={(e) => setWallName(e.target.value)} autoComplete="off" />
      <label htmlFor="your-name" className="sr-only">Your name</label>
      <Input id="your-name" placeholder="Your name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} autoComplete="given-name" />
      {error && <p className="px-1 text-footnote text-destructive">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={creating || !wallName.trim() || !displayName.trim()}>
        {creating ? "Laying out the felt…" : "Start a Bag Board"}
      </Button>
      {repository.mode === "demo" && (
        <Button type="button" variant="ghost" size="lg" className="w-full text-primary hover:bg-black/5" onClick={() => router.push("/w/demo")}>
          Peek at the Demo Board
        </Button>
      )}
    </form>
  );
}

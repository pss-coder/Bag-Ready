"use client";

import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getSavedDisplayName } from "../use-bag-wall";

type JoinWallCardProps = {
  onJoin: (displayName: string) => Promise<void>;
};

export function JoinWallCard({ onJoin }: JoinWallCardProps) {
  const [name, setName] = useState(getSavedDisplayName);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) return;
    setJoining(true);
    setError(null);
    try {
      await onJoin(name.trim());
    } catch (joinError) {
      setError(joinError instanceof Error ? joinError.message : "Could not join this wall");
      setJoining(false);
    }
  }

  return (
    <div className="mx-auto max-w-sm px-5 pt-[max(15vh,env(safe-area-inset-top))]">
      <form onSubmit={submit} className="rounded-[22px] bg-card p-6 text-center shadow-[0_20px_50px_-12px_rgb(0_0_0/0.3)]">
        <div className="text-5xl" aria-hidden>🎒</div>
        <h1 className="mt-3 text-title-2 font-bold tracking-tight">You&apos;re invited to a bag board</h1>
        <p className="mt-1.5 text-subhead text-muted-foreground">
          Snap your bag, list what&apos;s inside and stick it on the shared wool board.
        </p>
        <label htmlFor="display-name" className="sr-only">
          Your name
        </label>
        <Input
          id="display-name"
          autoFocus
          autoComplete="given-name"
          enterKeyHint="go"
          placeholder="Your name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-5 bg-background text-center"
        />
        {error && <p className="mt-2 text-footnote text-destructive">{error}</p>}
        <Button type="submit" size="lg" className="mt-3 w-full" disabled={!name.trim() || joining}>
          {joining ? "Joining…" : "Join the Board"}
        </Button>
      </form>
    </div>
  );
}

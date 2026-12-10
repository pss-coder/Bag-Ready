# BagReady

Snap a photo of your bag, add what's inside, and build a shared board of ready-to-go kits —
your **work** bag, your **outing** bag, your **travel** bag, and the **family** bag everyone fills in together.

Share a board link with friends or family: they snap their own bag, it's cut out in the browser
into a die-cut sticker, and it lands on everyone's wool board in real time. Anyone on the board
can peel a sticker up and move it — Figma-style, with live cursors, presence and sticker sounds.

## Live model
- **Presence** — who's looking at the board right now.
- **Broadcast** — cursors and in-flight sticker drags (~30 Hz, never stored).
- **Postgres Changes** — persisted bags, items, members and positions (`move_bag` RPC: any member can move any sticker; only owners edit contents, except the shared family bag).
- **Edge Function `wall-preview`** — service-role summary of a board for link previews (title + Open Graph image), with short-lived signed sticker URLs.

Only the finished sticker PNG (cut-out bag + white border, transparent background) is uploaded. The original photo never leaves the device.

## Stack
Next.js 16 · React 19 · Tailwind v4 + shadcn/ui (Apple HIG theme) · Supabase (anonymous auth, Postgres + RLS, Storage, Realtime) · Vercel

## Run locally
```bash
nvm use            # Node 20.19.5 (Tailwind's loader needs require(esm))
pnpm install
cp .env.example .env.local   # optional: leave blank for demo mode
pnpm dev
```

## Supabase setup
1. Create a project at supabase.com.
2. **Authentication → Sign In / Providers → enable "Anonymous sign-ins".** There is no login UI; every visitor gets an anonymous user so RLS can scope data with `auth.uid()`.
3. Copy the project URL and anon key into `.env.local` (and into Vercel project env vars).
4. Apply the schema and deploy the function: `supabase link --project-ref <ref>`, `supabase db push`, `supabase functions deploy wall-preview`.
5. Add your Vercel production URL and `https://*.vercel.app` to **Authentication → URL Configuration → Redirect URLs**.

### Access model
- A wall's share link (`/w/<slug>`) is the invitation: opening it calls `join_wall`, adding you as a member.
- Members can see every bag on the wall. Only the owner can edit or remove their bag — except the **family** bag, whose items any member can edit.
- Bag stickers live in the private `bag-photos` bucket at `{wall_id}/{user_id}/{bag_id}.png` and are served with signed URLs.

Background removal runs entirely in the browser via [`@imgly/background-removal`](https://github.com/imgly/background-removal-js) (AGPL-3.0).

# BagReady

Snap a photo of your bag, add what's inside, and build a shared wall of ready-to-go kits —
your **work** bag, your **outing** bag, your **travel** bag, and the **family** bag everyone fills in together.

Share a wall link with friends or family: they snap their own bag, it's cut out in the browser
and minted into an enamel-pin magnet, and it appears on everyone's fridge in real time.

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
4. Apply the schema: `supabase link --project-ref <ref>` then `supabase db push` (or paste `supabase/migrations/*.sql` into the SQL editor).
5. Add your Vercel production URL and `https://*.vercel.app` to **Authentication → URL Configuration → Redirect URLs**.

### Access model
- A wall's share link (`/w/<slug>`) is the invitation: opening it calls `join_wall`, adding you as a member.
- Members can see every bag on the wall. Only the owner can edit or remove their bag — except the **family** bag, whose items any member can edit.
- Bag photos live in the private `bag-photos` bucket at `{wall_id}/{user_id}/{bag_id}.png` and are served with signed URLs.

Background removal runs entirely in the browser via [`@imgly/background-removal`](https://github.com/imgly/background-removal-js) (AGPL-3.0).

# BagReady

**BagReady - Your bag pack list for your travels, so never have to remember about it next time**

### Pack in. Stick it. Forget it.

Snap a photo of your bag, add what’s inside and build a visual wall of ready-to go kits for your travel occasion.

**Try it → [bag-ready.vercel.app](https://bag-ready.vercel.app)**

<p align="center">
  <img src="public/demo/my-bag-sticker.png" alt="A real backpack, cut out into a BagReady sticker" width="320" />
</p>

---

## What it does

- **Snap your bag.** Take a photo and BagReady cuts the bag out right on your phone, turning it into a die-cut sticker. If the bag's edges can't be found, you can keep the whole photo as a sticker or retake it.
- **Say what's inside.** List the laptop, charger, umbrella and water bottle once, with suggestions for each occasion, then tick them off every time you head out.
- **A bag for every occasion.** Work 💼 · Outing 👜 · Travel 🧳 · Family 🎒. The Family bag is shared: everyone can add to its list.
- **Stick it on a shared board.** Every bag lands on a wool felt board. Share the link and friends and family stick their bags on too.
- **Move things around together, live.**
  - Peel a sticker up and drag it anywhere, Figma-style.
  - Everyone sees it move in real time, with live cursors and who's online.
  - Stickers make a peel and stick sound with a subtle haptic tap, which you can mute.
- **Links that look good when shared.** Each board link unfurls with its name, bag count and the stickers themselves.
- **Mobile first, Apple-style UI.** Bottom sheets, 44 pt touch targets, the system font, and light and dark mode.

## How it uses Supabase

| Feature | What it does in BagReady |
| --- | --- |
| **Anonymous Auth** | Every visitor gets an anonymous session, so there's no sign-up, and Row Level Security still scopes data with `auth.uid()`. |
| **Postgres + RLS** | Boards, members, bags and items, with RLS on every table. Opening a share link joins you to a board. Owners edit their own bags, anyone on the board can edit the Family bag, and anyone can move any sticker (through the `move_bag` RPC). |
| **Storage** | A private `bag-photos` bucket holds only the finished sticker PNGs, served with short-lived signed URLs. |
| **Realtime** | **Presence** shows who's on the board. **Broadcast** carries cursors and in-flight drags at about 30 Hz. **Postgres Changes** syncs saved bags, items and positions. |
| **Edge Functions** | `wall-preview` builds the share-link preview (title and Open Graph image) with the service role kept inside Supabase. |

### Privacy

The photo is processed on your device with [`@imgly/background-removal`](https://github.com/imgly/background-removal-js), which runs in WebAssembly in the browser. Only the finished sticker image is uploaded, never the original photo.

## Tech stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui · Supabase · Vercel

## Run it locally

```bash
nvm use                      # Node 20.19+ (see .nvmrc)
pnpm install
cp .env.example .env.local   # leave blank to run in demo mode
pnpm dev
```

Without Supabase keys the app runs in **demo mode**. Bags are saved in your browser, and two tabs show live dragging between each other.

### Connect Supabase

1. Create a project and turn on **Authentication → Sign In / Providers → Anonymous sign-ins**.
2. Put the project URL and publishable key in `.env.local` as `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Apply the schema and deploy the function:
   ```bash
   supabase link --project-ref <ref>
   supabase db push
   supabase functions deploy wall-preview
   ```

### Deploy

Import the repo on Vercel and add the same two `NEXT_PUBLIC_*` variables. Every push to `main` deploys.

## Project layout

```
src/app/                     # marketing page (/), /start, /w/[slug] board, OG images
src/features/bag-walls/      # board, stickers, cutout, realtime, repositories
src/features/marketing/      # landing page pieces
supabase/migrations/         # schema, RLS, RPCs, storage, realtime
supabase/functions/          # wall-preview Edge Function
```

## Credits

Built for the Supabase hackathon. Background removal by [IMG.LY](https://img.ly) (`@imgly/background-removal`, AGPL-3.0).

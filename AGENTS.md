# Repository Guidelines

## Overview & Stack
BagReady helps travelers photograph a bag, record its contents, and organize visual packing kits by occasion.

- **Frontend:** Next.js 16 (App Router) + React 19 + TypeScript; Tailwind CSS v4 (via `@tailwindcss/turbopack`) + shadcn/ui (Radix, `src/components/ui`), themed to Apple HIG
- **Backend & Storage:** Supabase (Auth, Postgres, Storage)
- **Hosting & Deployment:** Vercel
- **Package Manager:** pnpm

## Project Structure
The App Router app lives in `src/app/` (`page.tsx`, `layout.tsx`, `globals.css`). Static images and icons belong in `public/`, tests in `tests/` or beside the modules they cover, and Supabase schema changes in `supabase/migrations/` (create with `supabase migration new <name>`). Keep bag, item, and occasion features in focused modules.

## Commands
Run these commands from the repository root:

- Node: ^20.19 or ≥ 22.12 (Tailwind 4 loader needs `require(esm)`); run `nvm use` to pick up `.nvmrc`. After switching Node, `rm -rf .next` — the Turbopack build cache replays stale results
- Install: `pnpm install`
- Dev server: `pnpm dev`
- Build (verify before PR/deploy): `pnpm build`
- Test: Not configured yet; add a test script when a framework is selected.
- Lint / Typecheck: `pnpm lint && pnpm typecheck`
- Supabase local: `supabase start` / `supabase db reset`
- Vercel preview deploy: `vercel` (or `vercel --prebuilt`)

## Coding Style & Testing
Use TypeScript and two spaces for indentation. Run `pnpm lint` and `pnpm typecheck` before submitting. The MVP has no login UI: visitors get Supabase anonymous sessions (`signInAnonymously`) so RLS can use `auth.uid()`; access to a wall comes from joining via its share link. Avoid adding login flows unless the product scope changes. Without Supabase env vars the app runs in demo mode on seeded data. Use descriptive domain names such as `PackingKit`, `BagItem`, and `travelOccasion`. Use descriptive domain names such as `PackingKit`, `BagItem`, and `travelOccasion`. Add tests for packing-kit, item, and occasion behavior; no framework or coverage target is configured yet. Name tests to describe the behavior checked.

## Security & Deployment Rules
- Keep `.env.local` out of Git and maintain `.env.example` with placeholders only. Document new Vercel variables, including `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and any server-only secrets.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` or server secrets in client bundles or `NEXT_PUBLIC_*` variables.
- Run `pnpm build` before proposing deployment changes. Do not run `vercel --prod`, link or switch Vercel projects, or push remote Supabase migrations (`supabase db push`) without explicit approval.
- Ensure Supabase Auth redirects support Vercel preview domains (`*.vercel.app`) and production URLs.
- Enable Row Level Security (RLS) on every Supabase table and scope policies to the authenticated user with `auth.uid()`. Protect uploaded bag photos with user-scoped Storage policies; never commit real user images.

## Commits & Pull Requests
Commit completed changes regularly in small, coherent units instead of letting unrelated work accumulate. Use concise, imperative subjects, for example `Add packing kit creation flow`. Pull requests should summarize user-visible changes, note validation performed, link related issues, and include screenshots for visual changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

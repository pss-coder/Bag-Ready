-- BagReady: shared bag walls.
-- Visitors use Supabase anonymous sign-ins, so every request has an auth.uid()
-- even though the MVP has no login UI. Access to a wall is granted by joining it
-- through its share link (join_wall), which records a wall_members row.

create type public.bag_occasion as enum ('work', 'outing', 'travel', 'family');

create table public.walls (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 10),
  name text not null check (char_length(name) between 1 and 60),
  created_by uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.wall_members (
  wall_id uuid not null references public.walls (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  joined_at timestamptz not null default now(),
  primary key (wall_id, user_id)
);

create table public.bags (
  id uuid primary key default gen_random_uuid(),
  wall_id uuid not null references public.walls (id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  owner_name text not null check (char_length(owner_name) between 1 and 40),
  name text not null check (char_length(name) between 1 and 60),
  occasion public.bag_occasion not null,
  emoji text not null default '🎒',
  enamel_color text not null default 'indigo',
  photo_path text,
  created_at timestamptz not null default now()
);

create index bags_wall_id_idx on public.bags (wall_id);
create index bags_owner_id_idx on public.bags (owner_id);

create table public.bag_items (
  id uuid primary key default gen_random_uuid(),
  bag_id uuid not null references public.bags (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  packed boolean not null default false,
  added_by uuid default auth.uid() references auth.users (id) on delete set null,
  added_by_name text,
  created_at timestamptz not null default now()
);

create index bag_items_bag_id_idx on public.bag_items (bag_id);

-- Membership helpers (security definer avoids recursive RLS on wall_members).
create function public.is_wall_member(target_wall_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.wall_members
    where wall_id = target_wall_id and user_id = auth.uid()
  );
$$;

-- Owner of the bag, or any member when it is the shared family bag.
create function public.can_edit_bag_items(target_bag_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.bags b
    where b.id = target_bag_id
      and (
        b.owner_id = auth.uid()
        or (b.occasion = 'family' and public.is_wall_member(b.wall_id))
      )
  );
$$;

create function public.create_wall(wall_name text, display_name text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_wall public.walls;
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  insert into public.walls (name, created_by) values (trim(wall_name), auth.uid()) returning * into new_wall;
  insert into public.wall_members (wall_id, user_id, display_name) values (new_wall.id, auth.uid(), trim(display_name));
  return new_wall.slug;
end;
$$;

create function public.join_wall(wall_slug text, display_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_wall_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  select id into target_wall_id from public.walls where slug = wall_slug;
  if target_wall_id is null then
    raise exception 'Wall not found';
  end if;
  insert into public.wall_members (wall_id, user_id, display_name)
  values (target_wall_id, auth.uid(), trim(display_name))
  on conflict (wall_id, user_id) do update set display_name = excluded.display_name;
  return target_wall_id;
end;
$$;

revoke execute on function public.is_wall_member(uuid) from anon, public;
revoke execute on function public.can_edit_bag_items(uuid) from anon, public;
revoke execute on function public.create_wall(text, text) from anon, public;
revoke execute on function public.join_wall(text, text) from anon, public;
grant execute on function public.is_wall_member(uuid) to authenticated;
grant execute on function public.can_edit_bag_items(uuid) to authenticated;
grant execute on function public.create_wall(text, text) to authenticated;
grant execute on function public.join_wall(text, text) to authenticated;

-- Row Level Security
alter table public.walls enable row level security;
alter table public.wall_members enable row level security;
alter table public.bags enable row level security;
alter table public.bag_items enable row level security;

create policy "Members can view their walls" on public.walls
  for select to authenticated using (public.is_wall_member(id));
create policy "Creators can rename their walls" on public.walls
  for update to authenticated using (created_by = (select auth.uid())) with check (created_by = (select auth.uid()));

create policy "Members can view wall members" on public.wall_members
  for select to authenticated using (public.is_wall_member(wall_id));
create policy "Members can leave a wall" on public.wall_members
  for delete to authenticated using (user_id = (select auth.uid()));

create policy "Members can view bags" on public.bags
  for select to authenticated using (public.is_wall_member(wall_id));
create policy "Members can add their own bags" on public.bags
  for insert to authenticated with check (owner_id = (select auth.uid()) and public.is_wall_member(wall_id));
create policy "Owners can update their bags" on public.bags
  for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "Owners can remove their bags" on public.bags
  for delete to authenticated using (owner_id = (select auth.uid()));

create policy "Members can view bag items" on public.bag_items
  for select to authenticated using (
    exists (select 1 from public.bags b where b.id = bag_id and public.is_wall_member(b.wall_id))
  );
create policy "Editors can add bag items" on public.bag_items
  for insert to authenticated with check (public.can_edit_bag_items(bag_id));
create policy "Editors can update bag items" on public.bag_items
  for update to authenticated using (public.can_edit_bag_items(bag_id)) with check (public.can_edit_bag_items(bag_id));
create policy "Editors can remove bag items" on public.bag_items
  for delete to authenticated using (public.can_edit_bag_items(bag_id));

-- Storage: private bucket, objects at {wall_id}/{user_id}/{bag_id}.png
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('bag-photos', 'bag-photos', false, 5242880, array['image/png', 'image/webp', 'image/jpeg'])
on conflict (id) do nothing;

create policy "Members can view wall bag photos" on storage.objects
  for select to authenticated using (
    bucket_id = 'bag-photos'
    and public.is_wall_member(((storage.foldername(name))[1])::uuid)
  );
create policy "Members can upload their own bag photos" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'bag-photos'
    and (storage.foldername(name))[2] = (select auth.uid())::text
    and public.is_wall_member(((storage.foldername(name))[1])::uuid)
  );
create policy "Owners can replace their bag photos" on storage.objects
  for update to authenticated using (
    bucket_id = 'bag-photos' and (storage.foldername(name))[2] = (select auth.uid())::text
  );
create policy "Owners can delete their bag photos" on storage.objects
  for delete to authenticated using (
    bucket_id = 'bag-photos' and (storage.foldername(name))[2] = (select auth.uid())::text
  );

-- Realtime: stream bag and item changes to everyone on the wall (RLS applies).
alter publication supabase_realtime add table public.bags, public.bag_items, public.wall_members;

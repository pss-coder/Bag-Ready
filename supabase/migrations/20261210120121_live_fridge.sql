-- Figma-style fridge: bags have free positions that any wall member can move.
-- Positions are normalised (0–1) so every screen size shows the same layout.

create sequence public.bag_z_seq;

alter table public.bags
  add column pos_x real not null default 0.5 check (pos_x between 0 and 1),
  add column pos_y real not null default 0.1 check (pos_y between 0 and 1),
  add column rotation real not null default 0 check (rotation between -8 and 8),
  add column z bigint not null default nextval('public.bag_z_seq'),
  add column moved_by_name text,
  add column moved_at timestamptz;

-- Moving is a collaborative action open to every member, while other bag edits stay owner-only.
-- RLS cannot restrict which columns an update touches, so moves go through this function.
create function public.move_bag(target_bag_id uuid, x real, y real, tilt real default 0)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_wall_id uuid;
  mover_name text;
begin
  select wall_id into target_wall_id from public.bags where id = target_bag_id;
  if target_wall_id is null or not public.is_wall_member(target_wall_id) then
    raise exception 'Bag not found' using errcode = 'P0002';
  end if;

  select display_name into mover_name
  from public.wall_members
  where wall_id = target_wall_id and user_id = auth.uid();

  update public.bags
  set pos_x = least(greatest(x, 0), 1),
      pos_y = least(greatest(y, 0), 1),
      rotation = least(greatest(tilt, -8), 8),
      z = nextval('public.bag_z_seq'),
      moved_by_name = mover_name,
      moved_at = now()
  where id = target_bag_id;
end;
$$;

-- Summary for link previews, called only by the wall-preview Edge Function (service role),
-- which signs photo URLs and strips storage paths before anything leaves Supabase.
create function public.wall_preview(wall_slug text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'name', w.name,
    'bag_count', (select count(*) from public.bags b where b.wall_id = w.id),
    'member_count', (select count(*) from public.wall_members m where m.wall_id = w.id),
    'created_by_name', (
      select m.display_name from public.wall_members m
      where m.wall_id = w.id and m.user_id = w.created_by
    ),
    'bags', coalesce((
      select jsonb_agg(jsonb_build_object(
        'occasion', b.occasion,
        'enamel_color', b.enamel_color,
        'emoji', b.emoji,
        'photo_path', b.photo_path
      ) order by b.z desc)
      from (select * from public.bags b where b.wall_id = w.id order by b.z desc limit 6) b
    ), '[]'::jsonb)
  )
  from public.walls w
  where w.slug = wall_slug;
$$;

revoke execute on function public.move_bag(uuid, real, real, real) from anon, public;
grant execute on function public.move_bag(uuid, real, real, real) to authenticated;
revoke execute on function public.wall_preview(text) from public, anon, authenticated;
grant execute on function public.wall_preview(text) to service_role;

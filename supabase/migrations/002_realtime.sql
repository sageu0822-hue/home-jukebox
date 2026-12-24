-- Additive migration: preserves existing rooms and data.
create table if not exists public.jukebox_memberships (
 room_id text not null, user_id uuid not null references auth.users(id) on delete cascade,
 primary key(room_id,user_id)
);
create table if not exists public.jukebox_events (room_id text primary key, revision bigint not null default 0);
alter table public.jukebox_memberships enable row level security;
alter table public.jukebox_events enable row level security;
revoke all on public.jukebox_memberships,public.jukebox_events from anon,authenticated;
grant select on public.jukebox_memberships,public.jukebox_events to authenticated;
drop policy if exists own_membership on public.jukebox_memberships;
create policy own_membership on public.jukebox_memberships for select to authenticated using(user_id=auth.uid());
drop policy if exists member_events on public.jukebox_events;
create policy member_events on public.jukebox_events for select to authenticated using(exists(select 1 from public.jukebox_memberships m where m.room_id=jukebox_events.room_id and m.user_id=auth.uid()));
-- Publish only revision numbers. Never publish jukebox_state (contains credentials).
do $$ begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='jukebox_events') then
 alter publication supabase_realtime add table public.jukebox_events;
 end if;
end $$;

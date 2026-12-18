begin;
create schema if not exists ash_admin_private;
revoke all on schema ash_admin_private from public, anon, authenticated;
create table if not exists ash_admin_private.administrators (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
alter table ash_admin_private.administrators enable row level security;
revoke all on ash_admin_private.administrators from public, anon, authenticated;
create or replace function public.ash_admin_check()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists(select 1 from ash_admin_private.administrators a where a.user_id = auth.uid()) $$;
revoke all on function public.ash_admin_check() from public, anon, authenticated;
grant execute on function public.ash_admin_check() to authenticated;
commit;
-- After Google sign-in, copy your own UUID from Authentication > Users.
-- Run separately as database owner, replacing the placeholder:
-- insert into ash_admin_private.administrators(user_id) values ('YOUR-USER-UUID'::uuid) on conflict do nothing;

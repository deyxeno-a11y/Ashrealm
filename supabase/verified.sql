-- Stage on a copy first. Only the database administrator can bind accounts.
begin;
do $$ begin
  if has_schema_privilege('anon','public','CREATE') or has_schema_privilege('authenticated','public','CREATE') then
    raise exception 'Schema public must be protected before cutover';
  end if;
end $$;
create schema if not exists ash_private;
revoke all on schema ash_private from public, anon, authenticated;
create table ash_private.owners (
  owner_id uuid primary key references auth.users(id) on delete restrict,
  nick text unique not null check (nick = lower(nick) and length(nick) between 2 and 18)
);
alter table ash_private.owners enable row level security;

-- Preserve the existing data and optimistic concurrency mechanism.
-- Abort the whole transaction if the deployed signatures differ.
revoke execute on function public.ash_test_read(text),
  public.ash_test_write(text,jsonb,bigint) from public, anon, authenticated;

create function public.ash_profile_read() returns jsonb
language sql stable security definer set search_path = pg_catalog, public, pg_temp as $$
  select to_jsonb(public.ash_test_read(o.nick))
  from ash_private.owners o where o.owner_id = auth.uid()
$$;

create function public.ash_profile_write(payload jsonb, expected bigint) returns bigint
language plpgsql security definer set search_path = pg_catalog, public, pg_temp as $$
declare
  account_name text;
  previous jsonb;
begin
  select nick into account_name from ash_private.owners where owner_id = auth.uid();
  if account_name is null or lower(payload->>'name') is distinct from account_name
     or expected is null or expected <= 0 then
    raise exception 'Invalid account' using errcode = '42501';
  end if;
  previous := public.ash_profile_read();
  if previous->>'version' is distinct from expected::text then return null; end if;
  if jsonb_typeof(payload->'chars') is distinct from 'array'
     or jsonb_array_length(payload->'chars') > 4
     or (select count(distinct c->>'id') from jsonb_array_elements(payload->'chars') c)
         <> jsonb_array_length(payload->'chars')
     or exists (
       select c->>'id' from jsonb_array_elements(previous->'progress'->'chars') c
       except select c->>'id' from jsonb_array_elements(payload->'chars') c
     ) then raise exception 'Invalid character list'; end if;
  return public.ash_test_write(account_name,payload,expected);
end $$;

revoke all on function public.ash_profile_read(), public.ash_profile_write(jsonb,bigint) from public, anon;
grant execute on function public.ash_profile_read(), public.ash_profile_write(jsonb,bigint) to authenticated;
commit;

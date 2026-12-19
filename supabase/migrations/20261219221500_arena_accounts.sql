begin;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists ash_arena;
revoke all on schema ash_arena from public, anon, authenticated;
create table ash_arena.players (
 nick text primary key, display_name text not null, passhash text not null,
 session_hash bytea, expires timestamptz, failed integer default 0, locked_until timestamptz,
 heroes jsonb not null default '{}', rev integer not null default 0
);
revoke all on ash_arena.players from public,anon,authenticated;
alter table ash_arena.players enable row level security;
create function public.arena_enter(p_name text,p_password text,p_create boolean,p_class text)
returns jsonb language plpgsql security definer set search_path=pg_catalog,extensions as $$
declare
 k text:=lower(trim(p_name)); u ash_arena.players; token text;
begin
 if k is null or k !~ '^[a-zA-Zа-яА-ЯёЁіІїЇєЄґҐ0-9_-]{3,18}$' or p_password is null or length(p_password)<8 or octet_length(p_password)>72 or position(chr(10) in p_password)>0 then return '{"error":"format"}'; end if;
 if p_create then
  if p_class is null or p_class not in ('mage','archer','warrior') then return '{"error":"format"}'; end if;
  insert into ash_arena.players(nick,display_name,passhash,heroes)
  values(k,trim(p_name),crypt(p_password,gen_salt('bf',11)),jsonb_build_object(p_class,'{}'::jsonb))
  on conflict do nothing returning * into u;
  if not found then return '{"error":"exists"}'; end if;
 else
  select * into u from ash_arena.players where nick=k for update;
  if not found then return '{"error":"invalid"}'; end if;
  if u.locked_until>now() then return '{"error":"wait"}'; end if;
  if crypt(p_password,u.passhash)<>u.passhash then
   update ash_arena.players set failed=(failed+1)%6,locked_until=case when failed>=5 then now()+interval '2 minutes' end where nick=k;
   return '{"error":"invalid"}';
  end if;
 end if;
 token:=encode(gen_random_bytes(32),'hex');
 update ash_arena.players set session_hash=digest(token,'sha256'),expires=now()+interval '30 days',failed=0,locked_until=null where nick=k;
 return jsonb_build_object('name',u.display_name,'heroes',u.heroes,'rev',u.rev,'token',token);
end $$;
create function public.arena_session(p_name text,p_token text,p_op text,p_rev integer,p_class text,p_state jsonb)
returns jsonb language plpgsql security definer set search_path=pg_catalog,extensions as $$
declare k text:=lower(p_name);u ash_arena.players; field text;
begin
 select * into u from ash_arena.players where nick=k and session_hash=digest(p_token,'sha256') and expires>now() for update;
 if not found then return '{"error":"auth"}'; end if;
 if p_op='logout' then
  update ash_arena.players set session_hash=null,expires=null where nick=k;
  return '{"ok":true}';
 elsif p_op='save' then
  if p_rev is distinct from u.rev then return '{"error":"conflict"}'; end if;
  if p_class is null or p_class not in ('mage','archer','warrior') or jsonb_typeof(p_state) is distinct from 'object' or length(p_state::text)>600 then return '{"error":"format"}'; end if;
  foreach field in array array['level','xp','gold','kills','wave','bonus'] loop
   if jsonb_typeof(p_state->field) is distinct from 'number' or (p_state->>field)::numeric not between 0 and 999999999999 then return '{"error":"format"}'; end if;
  end loop;
  update ash_arena.players set heroes=jsonb_set(heroes,array[p_class],p_state),rev=rev+1 where nick=k returning * into u;
 elsif p_op is distinct from 'read' then return '{"error":"format"}';
 end if;
 return jsonb_build_object('name',u.display_name,'heroes',u.heroes,'rev',u.rev);
end $$;
revoke all on function public.arena_enter(text,text,boolean,text),public.arena_session(text,text,text,integer,text,jsonb) from public;
grant execute on function public.arena_enter(text,text,boolean,text),public.arena_session(text,text,text,integer,text,jsonb) to anon,authenticated;
do $$
declare n text:='qa_'||substr(md5(random()::text),1,12); pw text:=md5(random()::text); r jsonb; t text;
begin
 r:=public.arena_enter(n,pw,true,'mage');
 if r->>'token' is null then raise exception 'registration failed'; end if;
 r:=public.arena_enter(n,pw,false,'mage'); t:=r->>'token';
 r:=public.arena_session(n,t,'save',0,'warrior','{"level":2,"xp":11,"gold":30,"kills":12,"wave":2,"bonus":0.02}');
 if r#>>'{heroes,warrior,gold}' is distinct from '30' then raise exception 'save failed'; end if;
 if public.arena_session(n,'wrong','read',0,null,null)->>'error' is distinct from 'auth' then raise exception 'session check failed'; end if;
 perform public.arena_session(n,t,'logout',1,null,null);
 delete from ash_arena.players where nick=n;
end $$;
notify pgrst, 'reload schema';
commit;

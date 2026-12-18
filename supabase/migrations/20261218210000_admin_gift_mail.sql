begin;
create table if not exists ash_admin_private.gift_mail(id uuid primary key default gen_random_uuid(), nick text not null, character_name text not null, title text not null, body text not null, gold integer not null check(gold between 1 and 100000000), created_at timestamptz not null default now());
revoke all on ash_admin_private.gift_mail from public,anon,authenticated;
create or replace function public.ash_admin_send_mail(p_nick text,p_character text,p_title text,p_body text,p_gold integer)
returns void language plpgsql security definer set search_path='' as $$
begin
 if public.ash_admin_check() is distinct from true then raise exception 'Access denied'; end if;
 if p_gold is null or p_gold not between 1 and 100000000 or p_title is null or length(p_title) not between 1 and 100 or p_body is null or length(p_body)>1000 then raise exception 'Invalid mail'; end if;
 if (select count(*) from public.ash_test_saves s cross join lateral jsonb_array_elements(s.progress->'chars') c where s.nick=p_nick and c->>'name'=p_character)<>1 then raise exception 'Character not found or ambiguous'; end if;
 insert into ash_admin_private.gift_mail(nick,character_name,title,body,gold) values(p_nick,p_character,p_title,p_body,p_gold);
 insert into ash_admin_private.action_log(actor,nick,character_name,kind,amount,enchant) values(auth.uid(),p_nick,p_character,'mail_gold',p_gold,0);
end; $$;
create or replace function public.ash_test_gift_mail(p_nick text,p_character text)
returns jsonb language sql security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id','admin:'||id::text,'title',title,'text',body,'gold',gold,'read',false,'claimed',false) order by created_at),'[]'::jsonb) from ash_admin_private.gift_mail where nick=p_nick and character_name=p_character;
$$;
revoke all on function public.ash_admin_send_mail(text,text,text,text,integer),public.ash_test_gift_mail(text,text) from public,anon,authenticated;
grant execute on function public.ash_admin_send_mail(text,text,text,text,integer) to authenticated;
grant execute on function public.ash_test_gift_mail(text,text) to anon,authenticated;
notify pgrst,'reload schema';
commit;

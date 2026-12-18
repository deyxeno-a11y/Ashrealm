begin;
create or replace function public.ash_admin_grant_item(p_nick text, p_character text, p_kind text, p_amount integer)
returns void language plpgsql security definer set search_path = '' as $$
declare
 d jsonb; h jsonb; idx integer; matches integer; k text; tier text; r integer; t integer; part integer; cl integer; bag jsonb; shared jsonb; stock jsonb; oldnum bigint; capacity integer; i integer; v jsonb;
begin
 if public.ash_admin_check() is distinct from true then raise exception 'Access denied'; end if;
 if p_amount is null or p_amount < 1 or p_amount > 10000 then raise exception 'Invalid amount'; end if;
 select progress into d from public.ash_test_saves where nick=p_nick for update;
 if not found then raise exception 'Account not found'; end if;
 if jsonb_typeof(d) is distinct from 'object' then raise exception 'Invalid save'; end if;
 if p_kind ~ '^(class|pet)_(ordinary|improved|master)$' then
   k := case when split_part(p_kind,'_',1)='class' then 'classPackInventory' else 'petPacks' end;
   tier := split_part(p_kind,'_',2);
   shared := coalesce(d->'sharedProgress','{}'::jsonb);
   stock := coalesce(shared->k,'{}'::jsonb);
   oldnum := coalesce((stock->>tier)::bigint,0);
   -- Legacy character fields are merged by the game using maximum values.
   select greatest(oldnum,coalesce(max((c->k->>tier)::bigint),0)) into oldnum from jsonb_array_elements(d->'chars') c;
   stock := jsonb_set(stock,array[tier],to_jsonb(oldnum+p_amount),true);
   shared := jsonb_set(shared,array[k],stock,true);
   d := jsonb_set(d,'{sharedProgress}',shared,true);
 else
   select count(*),min(ord::integer-1) into matches,idx from jsonb_array_elements(d->'chars') with ordinality as x(c,ord) where c->>'name'=p_character;
   if matches<>1 then raise exception 'Character not unique or not found'; end if;
   h := d->'chars'->idx;
   if p_kind='mastery' then
     v := coalesce(h->'mastery','{"level":0,"xp":0,"coins":0,"slots":[],"pending":null}'::jsonb);
     v := jsonb_set(v,'{coins}',to_jsonb(coalesce((v->>'coins')::bigint,0)+p_amount),true);
     h := jsonb_set(h,'{mastery}',v,true);
   else
     bag := coalesce(h->'bag','[]'::jsonb);
     capacity := 48+8*greatest(0,least(24,coalesce((h->>'cubeUpgrades')::integer,0)));
     if p_kind ~ '^scroll_[2-8]$' then
       r := split_part(p_kind,'_',2)::integer;
       select min(ord::integer-1) into i from jsonb_array_elements(bag) with ordinality as x(c,ord)
       where c->>'type'='4' and c->>'r'=r::text and coalesce(c->>'lock','false')='false' and coalesce(c->>'bound','false')='false';
       if i is not null then
         bag := jsonb_set(bag,array[i::text,'n'],to_jsonb(coalesce((bag->i->>'n')::bigint,0)+p_amount));
       else
         if jsonb_array_length(bag)>=capacity then raise exception 'Inventory full'; end if;
         bag := bag || jsonb_build_array(jsonb_build_object('type',4,'r',r,'n',p_amount,'id',gen_random_uuid()::text,'plus',0,'fresh',true,'lock',false));
       end if;
     elsif p_kind ~ '^set_[0-3]_[0-5]$' then
       cl := split_part(p_kind,'_',2)::integer; part := split_part(p_kind,'_',3)::integer;
       if jsonb_array_length(bag)+p_amount>capacity then raise exception 'Inventory full'; end if;
       t := case when part=0 then 1 else 2 end;
       for i in 1..p_amount loop
         v := jsonb_build_object('type',t,'r',3,'n',1,'id',gen_random_uuid()::text,'plus',0,'fresh',true,'lock',false,'setClass',cl,'setPart',part);
         if part=0 then v:=v||jsonb_build_object('weaponClass',cl); end if;
         bag:=bag||jsonb_build_array(v);
       end loop;
     else raise exception 'Unknown item';
     end if;
     h:=jsonb_set(h,'{bag}',bag,true);
   end if;
   d:=jsonb_set(d,array['chars',idx::text],h);
 end if;
 update public.ash_test_saves set progress=d,version=version+1 where nick=p_nick;
end;
$$;
revoke all on function public.ash_admin_grant_item(text,text,text,integer) from public,anon,authenticated;
grant execute on function public.ash_admin_grant_item(text,text,text,integer) to authenticated;
commit;

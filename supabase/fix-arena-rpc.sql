-- AshRealm: refresh PostgREST exposure for existing arena RPCs.
-- Does not modify players, passwords, heroes or game saves.
BEGIN;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT USAGE ON SCHEMA ash_arena TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.arena_enter(text,text,boolean,text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.arena_session(text,text,text,integer,text,jsonb) TO anon, authenticated;
COMMIT;
NOTIFY pgrst, 'reload schema';

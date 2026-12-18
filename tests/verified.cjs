const {PGlite}=require('@electric-sql/pglite'), assert=require('node:assert/strict');
(async()=>{
const db=new PGlite()
await db.exec(`
create role anon; create role authenticated;
create schema auth; create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql as $$select current_setting('test.uid')::uuid$$;
create table profiles(n text primary key,p jsonb,v bigint);
insert into profiles values ('hero','{"name":"Hero","chars":[{"id":"abc","l":6}]}',85);
create function ash_test_read(text) returns jsonb language sql as $$select jsonb_build_object('progress',p,'version',v) from profiles where n=$1$$;
create function ash_test_write(text,jsonb,bigint) returns bigint language sql as $$update profiles set p=$2,v=v+1 where n=$1 and v=$3 returning v$$;
`)
await db.exec(require('fs').readFileSync('supabase/verified.sql','utf8'))
await db.exec(`insert into auth.users values ('00000000-0000-0000-0000-000000000001');
insert into ash_private.owners select id,'hero' from auth.users;
set role anon;`)
const query=async sql=>(await db.query('select '+sql+' as result')).rows[0].result
await assert.rejects(query('ash_profile_read()'),/permission denied/)
await db.exec("set role authenticated; set test.uid='00000000-0000-0000-0000-000000000002'")
assert.equal(await query('ash_profile_read()'),null)
const write=`ash_profile_write('{"name":"Hero","chars":[{"id":"abc","l":7}]}',85)`
await assert.rejects(query(write),/Invalid account/)
await db.exec("set test.uid='00000000-0000-0000-0000-000000000001'")
await assert.rejects(query("ash_test_read('hero')"),/permission denied/)
await assert.rejects(query(write.replace('Hero','Other')),/Invalid account/)
await assert.rejects(query(write.replace('abc','def')),/Invalid character/)
assert.equal(await query(write),86)
assert.equal(await query(write),null)
assert.equal((await query('ash_profile_read()')).progress.chars[0].l,7)
await db.close()
console.log('OK')
})().catch(e=>{console.error(e.message);process.exitCode=1})

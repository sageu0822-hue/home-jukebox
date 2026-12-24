import pg from 'npm:pg@8.16.3';
import {createHandler} from '../_shared/handler.js';
const env=(name:string)=>Deno.env.get(name);
// Prefer the platform-managed server credential; never return or log either URL.
const databaseUrl=env('SUPABASE_DB_URL')||env('JUKEBOX_DATABASE_URL');
const pool=new pg.Pool({connectionString:databaseUrl,ssl:true,max:1,connectionTimeoutMillis:8000,idleTimeoutMillis:10000,statement_timeout:8000});
async function transact(id:string,fn:any){
 if(!databaseUrl)throw Object.assign(new Error('Missing database configuration'),{code:'CONFIG_DB_MISSING'});
 if(/YOUR-PASSWORD|YOUR_PASSWORD/i.test(databaseUrl))throw Object.assign(new Error('Database placeholder not replaced'),{code:'CONFIG_DB_PLACEHOLDER'});
 const c=await pool.connect();
 try{await c.query('BEGIN');await c.query('SELECT pg_advisory_xact_lock(hashtext($1))',[id]);const r=await c.query('SELECT body FROM public.jukebox_state WHERE id=$1',[id]);const value=fn(r.rows[0]?.body);await c.query('INSERT INTO public.jukebox_state(id,body) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET body=excluded.body',[id,JSON.stringify(value.state)]);
 if(value.notify)await c.query('INSERT INTO public.jukebox_events(room_id,revision) VALUES($1,1) ON CONFLICT(room_id) DO UPDATE SET revision=jukebox_events.revision+1',[id]);
 await c.query('COMMIT');return value.result;
 }catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
}
async function authorize(req:Request){const bearer=req.headers.get('authorization');if(!bearer)return null;const r=await fetch(env('SUPABASE_URL')+'/auth/v1/user',{headers:{Authorization:bearer,apikey:env('SUPABASE_ANON_KEY')!},signal:AbortSignal.timeout(8000)});if(!r.ok)return null;return (await r.json()).id;}
async function bind(room:string,user:string){await pool.query('INSERT INTO public.jukebox_memberships(room_id,user_id) VALUES($1,$2) ON CONFLICT DO NOTHING',[room,user]);}
Deno.serve(createHandler({transact,authorize,bind,env}));

import { mkdirSync } from 'node:fs';
import pg from 'pg';
let db, pool;
export async function transact(id, fn) {
  if (process.env.DATABASE_URL) {
    pool ||= new pg.Pool({connectionString:process.env.DATABASE_URL,max:3});
    const c=await pool.connect();
    try { await c.query('BEGIN'); await c.query('SELECT pg_advisory_xact_lock(hashtext($1))',[id]);
      const r=await c.query('SELECT body FROM jukebox_state WHERE id=$1',[id]);
      const value=fn(r.rows[0]?.body); await c.query('INSERT INTO jukebox_state(id,body) VALUES($1,$2) ON CONFLICT(id) DO UPDATE SET body=EXCLUDED.body',[id,JSON.stringify(value.state)]);
      await c.query('COMMIT'); return value.result;
    } catch(e){await c.query('ROLLBACK');throw e;} finally{c.release();}
  }
  if(process.env.NETLIFY) throw new Error('云端数据库未配置，禁止使用临时磁盘保存房间');
  if(!db){mkdirSync('data',{recursive:true}); const {DatabaseSync}=await import('node:sqlite'); db=new DatabaseSync('data/jukebox.sqlite'); db.exec('CREATE TABLE IF NOT EXISTS state(id TEXT PRIMARY KEY,body TEXT NOT NULL)');}
  db.exec('BEGIN IMMEDIATE');
  try{const row=db.prepare('SELECT body FROM state WHERE id=?').get(id);const v=fn(row?JSON.parse(row.body):undefined);db.prepare('INSERT INTO state VALUES(?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body').run(id,JSON.stringify(v.state));db.exec('COMMIT');return v.result;}catch(e){db.exec('ROLLBACK');throw e;}
}

import { PGlite } from '@electric-sql/pglite'
import { postgis } from '@electric-sql/pglite-postgis'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const db = new PGlite({extensions:{postgis}})
try {
  // Supply only Supabase's schema dependencies inside a fresh in-memory database.
  await db.exec(`create role anon; create role authenticated;
    create schema extensions; create schema auth; create schema storage;
    create table auth.users(id uuid primary key);
    create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    set search_path=public,extensions;`)
  await db.exec(await readFile('backend/migrations/001_p0.sql','utf8'))
  const uid=crypto.randomUUID()
  await db.query('insert into auth.users values($1)',[uid])
  await db.query('insert into profiles(id) values($1)',[uid])
  const insert=`insert into hazard_reports(reporter_id,request_id,category,title,description,latitude,longitude,severity)
    values($1,$2,'lighting','Test','Fixture',$3,80.27,'medium')`
  const key=crypto.randomUUID()
  await db.query(insert,[uid,key,13.08])
  await assert.rejects(db.query(insert,[uid,key,13.08]),{code:'23505'})
  await assert.rejects(db.query(insert,[uid,crypto.randomUUID(),91]),{code:'23514'})
  assert.equal((await db.query('select id from hazard_reports where geospatial_point && st_makeenvelope(80,13,81,14,4326)')).rows.length,1)
  assert.equal((await db.query('select id from hazard_reports where geospatial_point && st_makeenvelope(13,80,14,81,4326)')).rows.length,0)
  assert.equal((await db.query('select public from storage.buckets')).rows[0].public,false)
  await db.exec('set role authenticated')
  await assert.rejects(db.exec("update profiles set role='authority'"),{code:'42501'})
  await db.exec('set role anon')
  await assert.rejects(db.exec('select reporter_id from hazard_reports'),{code:'42501'})
  console.log('Migration, spatial selection, constraints and role restrictions passed')
} catch(e){
  console.error(e.message,e.code,e.detail)
  process.exitCode=1
} finally { await db.close() }

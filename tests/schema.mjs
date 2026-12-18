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
  await db.exec(await readFile('backend/migrations/002_inspection_notes.sql','utf8'))
  // Execute the exact production aggregate against isolated PostGIS records.
  const source=await readFile('backend/app/reports.py','utf8')
  const fields=source.split('FIELDS = '+ '"'.repeat(3))[1].split('"'.repeat(3))[0]
  const overview=source.split('def overview():')[1].split('"'.repeat(3))[1].replace('{FIELDS}',fields)
  const stats=async()=> (await db.query(overview)).rows[0]
  assert.equal((await stats()).total,0)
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
  await db.exec('set search_path=public')
  const hazards = `select id,title,description,latitude,longitude,category,severity,
    verification_status,resolution_status,observed_at,created_at,
    exists(select 1 from hazard_images i where i.report_id=hazard_reports.id) as has_image
    from hazard_reports where verification_status!='rejected'
    and geospatial_point OPERATOR(extensions.&&) extensions.st_makeenvelope($1,$2,$3,$4,4326)
    order by created_at desc,id limit 100 offset $5`
  const bbox = [80.19,13.04,80.35,13.12]
  const result = await db.query(hazards,[...bbox,0])
  assert.equal(result.rows.length,1)
  assert.equal(result.rows[0].has_image,false)
  assert.equal((await db.query(hazards,[...bbox,100])).rows.length,0)
  const first=await stats()
  assert.equal(first.total,1)
  assert.equal(first.categories.lighting,1)
  assert.equal(first.pending,1)
  assert.equal(first.daily[0].total,1)
  assert.equal(first.recent[0].has_image,false)
  assert.ok(!('reporter_id' in first.recent[0]))
  await db.query(insert,[uid,crypto.randomUUID(),13.081])
  assert.equal((await stats()).areas[0].unresolved,2)
  await db.query("update hazard_reports set verification_status='rejected' where request_id=$1",[key])
  await db.exec("update hazard_reports set verification_status='verified', resolution_status='resolved' where verification_status='pending'")
  const reviewed=await stats()
  assert.deepEqual([reviewed.total,reviewed.verified,reviewed.resolved,reviewed.pending],[1,1,1,0])
  await db.query("insert into audit_logs(action_type,target_entity,inspection_note) values ('inspect','hazard_reports',$1)",['private'])
  await db.exec('set role authenticated')
  await assert.rejects(db.exec('select inspection_note from audit_logs'),{code:'42501'})
  await assert.rejects(db.exec("update profiles set role='authority'"),{code:'42501'})
  await db.exec('set role anon')
  await assert.rejects(db.exec('select reporter_id from hazard_reports'),{code:'42501'})
  console.log('Migration, spatial selection, constraints and role restrictions passed')
} catch(e){
  console.error(e.message,e.code,e.detail)
  process.exitCode=1
} finally { await db.close() }

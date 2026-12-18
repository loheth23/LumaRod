begin;
create extension if not exists postgis with schema extensions;
set local search_path = public, extensions;
create table profiles (
 id uuid primary key references auth.users on delete cascade,
 display_name text check(length(display_name)<=80),
 role text not null default 'citizen' check(role in ('citizen','authority')),
 created_at timestamptz default now(), updated_at timestamptz default now()
);
create table hazard_reports (
 id uuid primary key default gen_random_uuid(),
 reporter_id uuid references profiles on delete set null,
 request_id uuid not null, unique(reporter_id, request_id),
 category text not null check(category in ('lighting','streetlight','crossing','waterlogging','flood','pothole','surface','path','other')),
 title text not null check(length(trim(title)) between 1 and 120),
 description text not null check(length(trim(description)) between 1 and 2000),
 latitude double precision not null check(latitude between -90 and 90),
 longitude double precision not null check(longitude between -180 and 180),
 geospatial_point geometry(Point,4326) generated always as
 (st_setsrid(st_makepoint(longitude,latitude),4326)) stored,
 severity text not null check(severity in ('low','medium','high')),
 verification_status text not null default 'pending' check(verification_status in ('pending','verified','rejected')),
 resolution_status text not null default 'open' check(resolution_status in ('open','resolved')),
 observed_at timestamptz not null default now(),
 created_at timestamptz not null default now(), updated_at timestamptz default now()
);
create index on hazard_reports using gist(geospatial_point);
create index on hazard_reports(category);
create index on hazard_reports(verification_status,resolution_status);
create index on hazard_reports(created_at desc);
create index on hazard_reports(reporter_id,created_at desc);
create table hazard_images (
 id uuid primary key default gen_random_uuid(),
 report_id uuid not null unique references hazard_reports,
 storage_path text unique not null, mime_type text not null check(mime_type='image/jpeg'),
 file_size integer not null check(file_size>0), created_at timestamptz default now()
);
create table audit_logs (
 id uuid primary key default gen_random_uuid(), actor_id uuid references profiles on delete set null,
 action_type text not null, target_entity text not null, target_id uuid, created_at timestamptz default now()
);
create function public.lr_timestamp() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at=now(); return new; end $$;
create trigger touch_profile before update on profiles for each row execute function lr_timestamp();
create trigger touch_report before update on hazard_reports for each row execute function lr_timestamp();
alter table profiles enable row level security;
alter table hazard_reports enable row level security;
alter table hazard_images enable row level security;
alter table audit_logs enable row level security;
revoke all on profiles,hazard_reports,hazard_images,audit_logs from public, anon, authenticated;
-- Only Flask's trusted database connection accesses these tables.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values ('hazard-images','hazard-images',false,10485760,array['image/jpeg']);
commit;

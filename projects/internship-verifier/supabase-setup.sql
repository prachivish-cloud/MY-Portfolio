-- Run this once in Supabase: SQL Editor > New query > Run

create table reports (
  pk uuid primary key default gen_random_uuid(),
  co text, id text, ty text, de text,
  at bigint not null default (extract(epoch from now())*1000)::bigint
);
create table verified (
  pk uuid primary key default gen_random_uuid(),
  name text not null,
  at bigint not null default (extract(epoch from now())*1000)::bigint
);
create table alerts (
  pk uuid primary key default gen_random_uuid(),
  text text not null,
  at bigint not null default (extract(epoch from now())*1000)::bigint
);

alter table reports  enable row level security;
alter table verified enable row level security;
alter table alerts   enable row level security;

-- Everyone can read everything
create policy "read reports"  on reports  for select using (true);
create policy "read verified" on verified for select using (true);
create policy "read alerts"   on alerts   for select using (true);

-- Anyone (anonymous students) can submit a report, with size limits
create policy "submit reports" on reports for insert
  with check (char_length(coalesce(co,''))<=200 and char_length(coalesce(id,''))<=200
              and char_length(coalesce(de,''))<=500);

-- Only logged-in placement cell accounts can publish or remove
create policy "staff add verified" on verified for insert to authenticated with check (true);
create policy "staff del verified" on verified for delete to authenticated using (true);
create policy "staff add alerts"   on alerts   for insert to authenticated with check (true);
create policy "staff del alerts"   on alerts   for delete to authenticated using (true);
create policy "staff del reports"  on reports  for delete to authenticated using (true);

-- Live updates
alter publication supabase_realtime add table reports, verified, alerts;
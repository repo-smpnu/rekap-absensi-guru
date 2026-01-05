-- Create tables
create table teachers (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  keywords text[] default '{}',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table schedules (
  id uuid default gen_random_uuid() primary key,
  day text not null, -- 'Senin', 'Selasa', etc.
  class text not null, -- '7A', '8B', etc.
  teacher_id uuid references teachers(id) on delete cascade,
  subject text not null,
  periods text not null, -- '1-2', '3-4'
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table attendances (
  id uuid default gen_random_uuid() primary key,
  date date not null default current_date,
  day text not null,
  teacher_id uuid references teachers(id) on delete cascade,
  status text not null, -- 'HADIR', 'IZIN', 'ALPHA'
  note text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table teachers enable row level security;
alter table schedules enable row level security;
alter table attendances enable row level security;

-- Policies
create policy "Public Read Teachers" on teachers for select using (true);
create policy "Public Read Schedules" on schedules for select using (true);
create policy "Public Read Attendances" on attendances for select using (true);

create policy "Anon Insert Teachers" on teachers for insert with check (true);
create policy "Anon Update Teachers" on teachers for update using (true);
create policy "Anon Delete Teachers" on teachers for delete using (true);

create policy "Anon Insert Schedules" on schedules for insert with check (true);
create policy "Anon Update Schedules" on schedules for update using (true);
create policy "Anon Delete Schedules" on schedules for delete using (true);

create policy "Anon Insert Attendances" on attendances for insert with check (true);
create policy "Anon Update Attendances" on attendances for update using (true);
create policy "Anon Delete Attendances" on attendances for delete using (true);

-- Indexes
create index attendances_date_idx on attendances(date);
create index attendances_teacher_id_idx on attendances(teacher_id);
alter table attendances add constraint attendances_date_teacher_unique unique (date, teacher_id);


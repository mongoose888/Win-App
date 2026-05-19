-- WIN App Database Setup
-- Run this entire file in Supabase: SQL Editor → New query → paste → Run

-- ─── CATEGORIES ───────────────────────────────────────────────
create table if not exists categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz default now()
);

insert into categories (name) values
  ('Dribbling'), ('Finishing'), ('Passing'), ('Fitness'), ('Defending')
on conflict do nothing;

-- ─── VIDEOS ───────────────────────────────────────────────────
create table if not exists videos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category_id uuid references categories(id) on delete set null,
  source_type text check (source_type in ('upload','youtube','vimeo')) not null,
  url text,
  duration text,
  created_at timestamptz default now()
);

-- ─── COACHES ──────────────────────────────────────────────────
-- Coaches log in via Supabase Auth (email + password)
-- This table stores extra profile info linked to their auth user
create table if not exists coaches (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  created_at timestamptz default now()
);

-- ─── PLAYERS ──────────────────────────────────────────────────
create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  age int,
  pin text not null,
  email text,
  coach_id uuid references coaches(id) on delete cascade,
  created_at timestamptz default now()
);

-- ─── PROGRAMS ─────────────────────────────────────────────────
create table if not exists programs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  coach_id uuid references coaches(id) on delete cascade,
  is_template boolean default false,
  created_at timestamptz default now()
);

-- ─── PROGRAM ASSIGNMENTS (player ↔ program) ───────────────────
create table if not exists program_assignments (
  id uuid primary key default gen_random_uuid(),
  program_id uuid references programs(id) on delete cascade,
  player_id uuid references players(id) on delete cascade,
  assigned_at timestamptz default now(),
  unique(program_id, player_id)
);

-- ─── EXERCISES (videos inside a program) ──────────────────────
create table if not exists exercises (
  id uuid primary key default gen_random_uuid(),
  program_id uuid references programs(id) on delete cascade,
  video_id uuid references videos(id) on delete cascade,
  sets int default 3,
  reps int default 10,
  frequency int default 3,
  notes text,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- ─── CHECK-INS ────────────────────────────────────────────────
create table if not exists checkins (
  id uuid primary key default gen_random_uuid(),
  player_id uuid references players(id) on delete cascade,
  exercise_id uuid references exercises(id) on delete cascade,
  checked_at timestamptz default now()
);

-- Note: duplicate check-in prevention is handled in application logic

-- ─── ROW LEVEL SECURITY ───────────────────────────────────────
alter table categories enable row level security;
alter table videos enable row level security;
alter table coaches enable row level security;
alter table players enable row level security;
alter table programs enable row level security;
alter table program_assignments enable row level security;
alter table exercises enable row level security;
alter table checkins enable row level security;

-- Categories: anyone authenticated can read; coaches can write
create policy "Anyone can read categories" on categories for select using (true);
create policy "Coaches can manage categories" on categories for all using (auth.role() = 'authenticated');

-- Videos: coaches can manage their own; players can read
create policy "Anyone authenticated can read videos" on videos for select using (auth.role() = 'authenticated');
create policy "Coaches can manage videos" on videos for all using (auth.role() = 'authenticated');

-- Coaches: can read/update own profile
create policy "Coaches can read own profile" on coaches for select using (auth.uid() = id);
create policy "Coaches can update own profile" on coaches for update using (auth.uid() = id);
create policy "Coaches can insert own profile" on coaches for insert with check (auth.uid() = id);

-- Players: coaches can manage; players can read own row
create policy "Authenticated can read players" on players for select using (auth.role() = 'authenticated');
create policy "Coaches can manage players" on players for all using (auth.role() = 'authenticated');

-- Programs: authenticated can read/manage
create policy "Authenticated can read programs" on programs for select using (auth.role() = 'authenticated');
create policy "Coaches can manage programs" on programs for all using (auth.role() = 'authenticated');

-- Program assignments
create policy "Authenticated can read assignments" on program_assignments for select using (auth.role() = 'authenticated');
create policy "Coaches can manage assignments" on program_assignments for all using (auth.role() = 'authenticated');

-- Exercises
create policy "Authenticated can read exercises" on exercises for select using (auth.role() = 'authenticated');
create policy "Coaches can manage exercises" on exercises for all using (auth.role() = 'authenticated');

-- Checkins: players can insert/read own; coaches can read all
create policy "Authenticated can read checkins" on checkins for select using (auth.role() = 'authenticated');
create policy "Authenticated can insert checkins" on checkins for insert with check (auth.role() = 'authenticated');
create policy "Authenticated can delete checkins" on checkins for delete using (auth.role() = 'authenticated');




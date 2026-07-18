-- Camp Tournament Manager — initial schema

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Profiles (admins)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Players
-- ---------------------------------------------------------------------------
create table public.players (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index players_name_idx on public.players (lower(name));

-- ---------------------------------------------------------------------------
-- Banned / special teams (RN04)
-- ---------------------------------------------------------------------------
create table public.banned_teams (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);

insert into public.banned_teams (name) values
  ('Soccer Aid'),
  ('All-Star'),
  ('Classic XI'),
  ('Icons'),
  ('Heroes');

-- ---------------------------------------------------------------------------
-- Tournaments
-- ---------------------------------------------------------------------------
create type public.tournament_status as enum (
  'draft',
  'registration',
  'drawn',
  'group_stage',
  'group_quarters',
  'group_finals',
  'grand_final',
  'finished'
);

create table public.tournaments (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  event_date date not null,
  event_time time not null,
  entry_fee numeric(10, 2) not null default 0,
  max_players integer not null default 12 check (max_players >= 2),
  prize text,
  status public.tournament_status not null default 'draft',
  champion_participant_id uuid,
  runner_up_participant_id uuid,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Participants
-- ---------------------------------------------------------------------------
create type public.group_key as enum ('A', 'B');

create table public.tournament_participants (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  player_id uuid not null references public.players (id) on delete restrict,
  team_name text not null,
  group_key public.group_key,
  seed integer,
  created_at timestamptz not null default now(),
  unique (tournament_id, player_id)
);

create index participants_tournament_idx on public.tournament_participants (tournament_id);

alter table public.tournaments
  add constraint tournaments_champion_fk
  foreign key (champion_participant_id)
  references public.tournament_participants (id)
  on delete set null;

alter table public.tournaments
  add constraint tournaments_runner_up_fk
  foreign key (runner_up_participant_id)
  references public.tournament_participants (id)
  on delete set null;

-- ---------------------------------------------------------------------------
-- Matches
-- ---------------------------------------------------------------------------
create type public.match_stage as enum (
  'group_round_1',
  'group_quarter',
  'group_final',
  'grand_final'
);

create type public.match_status as enum (
  'scheduled',
  'completed'
);

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  tournament_id uuid not null references public.tournaments (id) on delete cascade,
  stage public.match_stage not null,
  group_key public.group_key,
  round_label text,
  leg integer not null default 1,
  home_participant_id uuid references public.tournament_participants (id) on delete set null,
  away_participant_id uuid references public.tournament_participants (id) on delete set null,
  home_goals integer,
  away_goals integer,
  home_penalties integer,
  away_penalties integer,
  status public.match_status not null default 'scheduled',
  decided_by_penalties boolean not null default false,
  sort_order integer not null default 0,
  played_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (
    (home_goals is null and away_goals is null)
    or (home_goals is not null and away_goals is not null and home_goals >= 0 and away_goals >= 0)
  )
);

create index matches_tournament_idx on public.matches (tournament_id, stage);

-- ---------------------------------------------------------------------------
-- Player career stats (updated on result save / tournament finish)
-- ---------------------------------------------------------------------------
create table public.player_stats (
  player_id uuid primary key references public.players (id) on delete cascade,
  tournaments_played integer not null default 0,
  matches_played integer not null default 0,
  wins integer not null default 0,
  losses integer not null default 0,
  goals_for integer not null default 0,
  goals_against integer not null default 0,
  titles integer not null default 0,
  runner_ups integer not null default 0,
  points integer not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger players_updated_at
  before update on public.players
  for each row execute function public.set_updated_at();

create trigger tournaments_updated_at
  before update on public.tournaments
  for each row execute function public.set_updated_at();

create trigger matches_updated_at
  before update on public.matches
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.players enable row level security;
alter table public.banned_teams enable row level security;
alter table public.tournaments enable row level security;
alter table public.tournament_participants enable row level security;
alter table public.matches enable row level security;
alter table public.player_stats enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- Admins: full access
create policy "Admins manage profiles" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage players" on public.players
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage banned_teams" on public.banned_teams
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage tournaments" on public.tournaments
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage participants" on public.tournament_participants
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage matches" on public.matches
  for all using (public.is_admin()) with check (public.is_admin());

create policy "Admins manage player_stats" on public.player_stats
  for all using (public.is_admin()) with check (public.is_admin());

-- Public read for ranking / finished tournaments (optional TV / future)
create policy "Public read finished tournaments" on public.tournaments
  for select using (status = 'finished' or public.is_admin());

create policy "Public read player_stats" on public.player_stats
  for select using (true);

create policy "Public read players" on public.players
  for select using (true);

-- Realtime
alter publication supabase_realtime add table public.tournaments;
alter publication supabase_realtime add table public.matches;
alter publication supabase_realtime add table public.tournament_participants;
alter publication supabase_realtime add table public.player_stats;

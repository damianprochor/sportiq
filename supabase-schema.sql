-- =====================================================
-- SPORTIQ — Schema completo para Supabase
-- Ejecutar en Supabase SQL Editor (en orden)
-- =====================================================

-- ── EXTENSIONES ──────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ── CIUDADES ─────────────────────────────────────────
create table public.cities (
  id text primary key,
  name text not null,
  province text not null
);

insert into public.cities values
  ('ba', 'Buenos Aires', 'Buenos Aires'),
  ('cor', 'Córdoba', 'Córdoba'),
  ('ros', 'Rosario', 'Santa Fe'),
  ('men', 'Mendoza', 'Mendoza'),
  ('tuc', 'Tucumán', 'Tucumán'),
  ('tot', 'Totoras', 'Santa Fe'),
  ('mar', 'Mar del Plata', 'Buenos Aires'),
  ('sal', 'Salta', 'Salta'),
  ('bah', 'Bahía Blanca', 'Buenos Aires'),
  ('res', 'Resistencia', 'Chaco');

-- ── CLUBES ───────────────────────────────────────────
create table public.clubs (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  short_name text not null,
  city_id text references public.cities(id),
  logo_url text,
  created_at timestamptz default now()
);

insert into public.clubs (name, short_name, city_id) values
  ('Obras Basket', 'OBR', 'ba'),
  ('San Lorenzo de Almagro', 'SL', 'ba'),
  ('Instituto Athletic', 'INS', 'cor'),
  ('Atenas de Córdoba', 'ATE', 'cor'),
  ('Regatas Rosario', 'REG', 'ros'),
  ('Náutico Sportivo', 'NAU', 'ros'),
  ('Independiente Rivadavia', 'IND', 'men'),
  ('Los Cóndores BC', 'CON', 'men'),
  ('San Martín Tucumán', 'SMT', 'tuc'),
  ('Universitario Norte', 'UNI', 'tuc'),
  ('Atlético Totoras', 'ATT', 'tot'),
  ('Unión Deportiva Totoras', 'UDT', 'tot'),
  ('Quilmes Mar del Plata', 'QUI', 'mar'),
  ('Peñarol de Mar del Plata', 'PEN', 'mar'),
  ('Central Norte Salta', 'CNS', 'sal'),
  ('Juventud Unida Salta', 'JUS', 'sal'),
  ('Estudiantes Bahía', 'EST', 'bah'),
  ('Bahiense del Norte', 'BDN', 'bah'),
  ('Chaco For Ever BC', 'CFE', 'res'),
  ('Sarmiento Resistencia', 'SAR', 'res');

-- ── PROFILES (extiende auth.users) ───────────────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('player', 'coach', 'federation')),
  name text not null,
  email text not null,
  club_id uuid references public.clubs(id),
  avatar_url text,
  created_at timestamptz default now()
);

-- Auto-crear profile al registrarse
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, role, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'role', 'player'),
    coalesce(new.raw_user_meta_data->>'name', ''),
    new.email
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── JUGADORES ────────────────────────────────────────
create table public.players (
  id uuid primary key default uuid_generate_v4(),
  profile_id uuid references public.profiles(id),
  club_id uuid references public.clubs(id) not null,
  name text not null,
  number int not null,
  position text not null check (position in ('Base','Escolta','Alero','Ala-Pivot','Pivot')),
  position_secondary text check (position_secondary in ('Base','Escolta','Alero','Ala-Pivot','Pivot')),
  dominant_hand text default 'Derecha' check (dominant_hand in ('Derecha','Izquierda')),
  age int not null,
  birth_date date,
  height_cm int not null,
  weight_kg numeric(5,1) not null,
  wingspan_cm int,
  standing_reach_cm int,
  vertical_jump_standing_cm int,
  vertical_jump_running_cm int,
  sprint_34_sec numeric(4,2),
  lane_agility_sec numeric(4,2),
  grip_strength_kg int,
  kcal_goal int default 2500,
  protein_goal_g int default 120,
  role_label text default 'Desarrollo',
  emoji text default '⚡',
  active boolean default true,
  created_at timestamptz default now()
);

-- ── PARTIDOS ─────────────────────────────────────────
create table public.games (
  id uuid primary key default uuid_generate_v4(),
  club_id uuid references public.clubs(id) not null,
  date date not null,
  rival text not null,
  home boolean default true,
  score_own int,
  score_rival int,
  notes text,
  created_at timestamptz default now()
);

-- ── ESTADÍSTICAS POR JUGADOR ─────────────────────────
create table public.player_stats (
  id uuid primary key default uuid_generate_v4(),
  player_id uuid references public.players(id) on delete cascade not null,
  game_id uuid references public.games(id) on delete set null,
  date date not null,
  type text not null check (type in ('partido','entrenamiento')),
  pts int default 0,
  reb_o int default 0,
  reb_d int default 0,
  ast int default 0,
  stl int default 0,
  blk int default 0,
  to_count int default 0,
  fouls int default 0,
  minutes numeric(4,1) default 0,
  fg_made int default 0,
  fg_att int default 0,
  fg3_made int default 0,
  fg3_att int default 0,
  ft_made int default 0,
  ft_att int default 0,
  created_at timestamptz default now()
);

-- Vista con estadísticas calculadas
create or replace view public.player_stats_computed as
select
  ps.*,
  case when ps.fg_att > 0 then round(ps.fg_made::numeric / ps.fg_att * 100, 1) else 0 end as fg_pct,
  case when ps.fg3_att > 0 then round(ps.fg3_made::numeric / ps.fg3_att * 100, 1) else 0 end as fg3_pct,
  case when ps.ft_att > 0 then round(ps.ft_made::numeric / ps.ft_att * 100, 1) else 0 end as ft_pct,
  case when (ps.fg_att + ps.fg3_att + 0.44 * ps.ft_att) > 0
    then round((ps.fg_made + ps.fg3_made + 0.44 * ps.ft_made) / (ps.fg_att + ps.fg3_att + 0.44 * ps.ft_att) * 100, 1)
    else 0
  end as ts_pct,
  case when ps.minutes > 0
    then round((ps.pts * 1.0 + (ps.reb_o + ps.reb_d) * 1.2 + ps.ast * 1.5 + ps.stl * 2 + ps.blk * 2 - ps.to_count * 1.5) / ps.minutes * 36, 1)
    else 0
  end as per
from public.player_stats ps;

-- Vista promedios por jugador
create or replace view public.player_stats_avg as
select
  player_id,
  count(*) as games_played,
  round(avg(pts), 1) as pts,
  round(avg(reb_o + reb_d), 1) as reb,
  round(avg(ast), 1) as ast,
  round(avg(stl), 1) as stl,
  round(avg(blk), 1) as blk,
  round(avg(to_count), 1) as to_count,
  round(avg(minutes), 1) as minutes,
  case when sum(fg_att) > 0 then round(sum(fg_made)::numeric / sum(fg_att) * 100, 1) else 0 end as fg_pct,
  case when sum(fg3_att) > 0 then round(sum(fg3_made)::numeric / sum(fg3_att) * 100, 1) else 0 end as fg3_pct,
  case when sum(ft_att) > 0 then round(sum(ft_made)::numeric / sum(ft_att) * 100, 1) else 0 end as ft_pct,
  case when (sum(fg_att) + sum(fg3_att) + 0.44 * sum(ft_att)) > 0
    then round((sum(fg_made) + sum(fg3_made) + 0.44 * sum(ft_made)) / (sum(fg_att) + sum(fg3_att) + 0.44 * sum(ft_att)) * 100, 1)
    else 0
  end as ts_pct
from public.player_stats
group by player_id;

-- ── OBJETIVOS ────────────────────────────────────────
create table public.player_objectives (
  id uuid primary key default uuid_generate_v4(),
  player_id uuid references public.players(id) on delete cascade not null,
  created_by uuid references public.profiles(id),
  title text not null,
  type text not null check (type in ('Técnico','Físico','Actitudinal','Nutrición')),
  progress_pct int default 0 check (progress_pct between 0 and 100),
  target_date date,
  notes text,
  active boolean default true,
  created_at timestamptz default now()
);

-- ── REGISTRO NUTRICIONAL ─────────────────────────────
create table public.nutrition_logs (
  id uuid primary key default uuid_generate_v4(),
  player_id uuid references public.players(id) on delete cascade not null,
  date date not null default current_date,
  meal_name text not null,
  kcal int not null,
  protein_g numeric(5,1) default 0,
  carbs_g numeric(5,1) default 0,
  fat_g numeric(5,1) default 0,
  time_of_day time,
  ai_analyzed boolean default false,
  photo_url text,
  created_at timestamptz default now()
);

-- ── ASISTENCIA ───────────────────────────────────────
create table public.attendance (
  id uuid primary key default uuid_generate_v4(),
  player_id uuid references public.players(id) on delete cascade not null,
  date date not null default current_date,
  present boolean not null,
  notes text,
  unique(player_id, date)
);

-- ── NOTAS DEL ENTRENADOR ─────────────────────────────
create table public.coach_notes (
  id uuid primary key default uuid_generate_v4(),
  player_id uuid references public.players(id) on delete cascade not null,
  coach_id uuid references public.profiles(id) not null,
  text text not null,
  positive boolean default true,
  created_at timestamptz default now()
);

-- ── ROW LEVEL SECURITY ───────────────────────────────
alter table public.profiles enable row level security;
alter table public.players enable row level security;
alter table public.player_stats enable row level security;
alter table public.player_objectives enable row level security;
alter table public.nutrition_logs enable row level security;
alter table public.attendance enable row level security;
alter table public.coach_notes enable row level security;
alter table public.clubs enable row level security;
alter table public.cities enable row level security;
alter table public.games enable row level security;

-- Ciudades y clubes: lectura pública
create policy "Cities are public" on public.cities for select using (true);
create policy "Clubs are public" on public.clubs for select using (true);

-- Profiles: cada uno ve el suyo
create policy "Profiles: own" on public.profiles for all using (auth.uid() = id);

-- Jugadores: el jugador ve el suyo, el coach ve los de su club
create policy "Players: self" on public.players for select using (
  profile_id = auth.uid()
);
create policy "Players: coach sees club" on public.players for select using (
  club_id in (
    select club_id from public.profiles where id = auth.uid() and role = 'coach'
  )
);
create policy "Players: coach manages" on public.players for all using (
  club_id in (
    select club_id from public.profiles where id = auth.uid() and role in ('coach','federation')
  )
);
create policy "Players: federation reads all" on public.players for select using (
  exists (select 1 from public.profiles where id = auth.uid() and role = 'federation')
);

-- Stats: jugador ve las suyas, coach ve las de su club
create policy "Stats: self" on public.player_stats for select using (
  player_id in (select id from public.players where profile_id = auth.uid())
);
create policy "Stats: coach" on public.player_stats for all using (
  player_id in (
    select p.id from public.players p
    join public.profiles pr on pr.id = auth.uid()
    where p.club_id = pr.club_id and pr.role in ('coach','federation')
  )
);

-- Nutrición: solo el jugador
create policy "Nutrition: self" on public.nutrition_logs for all using (
  player_id in (select id from public.players where profile_id = auth.uid())
);
create policy "Nutrition: coach reads" on public.nutrition_logs for select using (
  player_id in (
    select p.id from public.players p
    join public.profiles pr on pr.id = auth.uid()
    where p.club_id = pr.club_id and pr.role in ('coach','federation')
  )
);

-- Asistencia
create policy "Attendance: coach manages" on public.attendance for all using (
  player_id in (
    select p.id from public.players p
    join public.profiles pr on pr.id = auth.uid()
    where p.club_id = pr.club_id and pr.role in ('coach','federation')
  )
);

-- Objetivos
create policy "Objectives: player reads own" on public.player_objectives for select using (
  player_id in (select id from public.players where profile_id = auth.uid())
);
create policy "Objectives: coach manages" on public.player_objectives for all using (
  player_id in (
    select p.id from public.players p
    join public.profiles pr on pr.id = auth.uid()
    where p.club_id = pr.club_id and pr.role in ('coach','federation')
  )
);

-- Notas
create policy "Notes: player reads own" on public.coach_notes for select using (
  player_id in (select id from public.players where profile_id = auth.uid())
);
create policy "Notes: coach manages" on public.coach_notes for all using (
  coach_id = auth.uid()
);

-- Games
create policy "Games: club members" on public.games for all using (
  club_id in (
    select club_id from public.profiles where id = auth.uid()
  )
);

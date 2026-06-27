export type Role = 'player' | 'coach' | 'federation'

export type Position = 'Base' | 'Escolta' | 'Alero' | 'Ala-Pivot' | 'Pivot'

export type ObjectiveType = 'Técnico' | 'Físico' | 'Actitudinal' | 'Nutrición'

export interface City {
  id: string
  name: string
  province: string
}

export interface Club {
  id: string
  name: string
  short_name: string
  city_id: string
  logo_url?: string
  created_at: string
}

export interface Profile {
  id: string
  user_id: string
  role: Role
  name: string
  email: string
  club_id?: string
  avatar_url?: string
  created_at: string
}

export interface Player {
  id: string
  profile_id: string
  club_id: string
  name: string
  number: number
  position: Position
  position_secondary?: Position
  dominant_hand: 'Derecha' | 'Izquierda'
  age: number
  birth_date?: string
  height_cm: number
  weight_kg: number
  wingspan_cm?: number
  standing_reach_cm?: number
  vertical_jump_standing_cm?: number
  vertical_jump_running_cm?: number
  sprint_34_sec?: number
  lane_agility_sec?: number
  grip_strength_kg?: number
  kcal_goal: number
  protein_goal_g: number
  role_label?: string
  emoji: string
  active: boolean
  created_at: string
  // Relations
  club?: Club
}

export interface PlayerStats {
  id: string
  player_id: string
  game_id?: string
  date: string
  type: 'partido' | 'entrenamiento'
  pts: number
  reb_o: number
  reb_d: number
  ast: number
  stl: number
  blk: number
  to_count: number
  fouls: number
  minutes: number
  fg_made: number
  fg_att: number
  fg3_made: number
  fg3_att: number
  ft_made: number
  ft_att: number
  // Computed
  fg_pct?: number
  fg3_pct?: number
  ft_pct?: number
  ts_pct?: number
  efg_pct?: number
  per?: number
  bpm?: number
}

export interface PlayerObjective {
  id: string
  player_id: string
  created_by: string // coach profile_id
  title: string
  type: ObjectiveType
  progress_pct: number
  target_date?: string
  notes?: string
  active: boolean
  created_at: string
}

export interface NutritionLog {
  id: string
  player_id: string
  date: string
  meal_name: string
  kcal: number
  protein_g: number
  carbs_g: number
  fat_g: number
  time: string
  ai_analyzed: boolean
  photo_url?: string
  created_at: string
}

export interface Attendance {
  id: string
  player_id: string
  date: string
  present: boolean
  notes?: string
}

export interface Game {
  id: string
  club_id: string
  date: string
  rival: string
  home: boolean
  score_own?: number
  score_rival?: number
  notes?: string
  created_at: string
}

export interface CoachNote {
  id: string
  player_id: string
  coach_id: string
  text: string
  positive: boolean
  created_at: string
}

// Aggregated player view for display
export interface PlayerView extends Player {
  stats_avg?: Partial<PlayerStats>
  attendance_pct?: number
  nutrition_today_pct?: number
  objectives?: PlayerObjective[]
  notes?: CoachNote[]
}

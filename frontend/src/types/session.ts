export interface SetLog {
  set_number: number;
  weight: number;
  reps: number;
  timestamp: string;
}

export interface SessionCreate {
  plan_id: string;
}

export interface Session {
  id: string;
  plan_id: string;
  user_id: string;
  date: string;
  sets: SetLog[];
  completed: boolean;
  total_volume: number;
  estimated_1rm: number;
  offline_synced: boolean;
  created_at: string;
}

export interface SetLogCreate {
  set_number: number;
  weight: number;
  reps: number;
}

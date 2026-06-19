export interface PlanExercise {
  exercise_id: string;
  sets: number;
  reps: number;
  target_weight: number;
}

export interface PlanDay {
  day: string;
  exercises: PlanExercise[];
}

export interface WorkoutPlan {
  id: string;
  name: string;
  days: PlanDay[];
  owner_id: string;
  assigned_to?: string;
  is_template: boolean;
  created_at: string;
  updated_at: string;
}

export interface PlanCreate {
  name: string;
  days: PlanDay[];
  is_template?: boolean;
}

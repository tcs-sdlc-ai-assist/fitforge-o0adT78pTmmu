export interface MacroTargets {
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
}

export interface Goal {
  id: string;
  user_id: string;
  target_weight?: number;
  macro_targets?: MacroTargets;
  updated_at: string;
}

export interface GoalCreate {
  target_weight?: number;
  macro_targets?: MacroTargets;
}

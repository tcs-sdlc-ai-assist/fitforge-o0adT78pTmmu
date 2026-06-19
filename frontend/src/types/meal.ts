import type { MacroInfo } from './food';

export interface MealFood {
  food_id: string;
  name: string;
  qty: number;
  macros: MacroInfo;
}

export interface Meal {
  id: string;
  user_id: string;
  date: string;
  foods: MealFood[];
  macro_totals: MacroInfo;
  created_at: string;
}

export interface MealCreate {
  date: string;
  foods: { food_id: string; qty: number }[];
}

export interface MacroTotals {
  date: string;
  totals: MacroInfo;
}

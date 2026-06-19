export interface MacroInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export type FoodType = 'db' | 'custom';

export interface Food {
  id: string;
  name: string;
  macros: MacroInfo;
  owner_id?: string;
  food_type: FoodType;
}

export interface CustomFoodCreate {
  name: string;
  macros: MacroInfo;
}

export interface FoodSearchResult {
  foods: Food[];
  total: number;
}

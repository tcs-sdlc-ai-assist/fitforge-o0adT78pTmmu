import type { MacroTotals, Meal, MealCreate } from '../types';
import apiClient from './client';

export async function logMeal(data: MealCreate): Promise<Meal> {
  const response = await apiClient.post<Meal>('/api/v1/meals', data);
  return response.data;
}

export async function getMeals(date: string): Promise<Meal[]> {
  const response = await apiClient.get<Meal[]>('/api/v1/meals', {
    params: { date },
  });
  return response.data;
}

export async function getDailyMacros(date: string): Promise<MacroTotals> {
  const response = await apiClient.get<MacroTotals>('/api/v1/meals/macros', {
    params: { date },
  });
  return response.data;
}

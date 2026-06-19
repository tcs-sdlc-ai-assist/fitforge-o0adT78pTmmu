import type { CustomFoodCreate, Food, FoodSearchResult } from '../types';
import apiClient from './client';

export async function searchFoods(
  query: string,
  params?: { page?: number; page_size?: number },
): Promise<FoodSearchResult> {
  const response = await apiClient.get<FoodSearchResult>('/api/v1/foods/search', {
    params: { q: query, ...params },
  });
  return response.data;
}

export async function createCustomFood(data: CustomFoodCreate): Promise<Food> {
  const response = await apiClient.post<Food>('/api/v1/foods/custom', data);
  return response.data;
}

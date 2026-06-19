import type { Goal, GoalCreate } from '../types';
import apiClient from './client';

export async function setGoal(data: GoalCreate): Promise<Goal> {
  const response = await apiClient.post<Goal>('/api/v1/goals', data);
  return response.data;
}

export async function getGoal(): Promise<Goal> {
  const response = await apiClient.get<Goal>('/api/v1/goals');
  return response.data;
}

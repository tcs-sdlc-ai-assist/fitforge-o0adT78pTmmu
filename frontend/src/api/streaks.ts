import type { Streak } from '../types';
import apiClient from './client';

export async function getStreak(): Promise<Streak> {
  const response = await apiClient.get<Streak>('/api/v1/streaks');
  return response.data;
}

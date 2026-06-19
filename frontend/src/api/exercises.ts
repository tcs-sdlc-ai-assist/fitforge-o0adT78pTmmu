import type { Exercise, ExerciseCreate, PaginatedResponse } from '../types';
import apiClient from './client';

export async function getExercises(params?: {
  muscle_group?: string;
  search?: string;
  page?: number;
  page_size?: number;
}): Promise<PaginatedResponse<Exercise>> {
  const response = await apiClient.get<PaginatedResponse<Exercise>>('/api/v1/exercises', {
    params,
  });
  return response.data;
}

export async function createExercise(data: ExerciseCreate): Promise<Exercise> {
  const response = await apiClient.post<Exercise>('/api/v1/exercises', data);
  return response.data;
}

export async function deleteExercise(id: string): Promise<void> {
  await apiClient.delete(`/api/v1/exercises/${id}`);
}

import type { PaginatedResponse, PlanCreate, WorkoutPlan } from '../types';
import apiClient from './client';

export async function getPlans(params?: {
  page?: number;
  page_size?: number;
}): Promise<PaginatedResponse<WorkoutPlan>> {
  const response = await apiClient.get<PaginatedResponse<WorkoutPlan>>('/api/v1/plans', {
    params,
  });
  return response.data;
}

export async function getPlan(id: string): Promise<WorkoutPlan> {
  const response = await apiClient.get<WorkoutPlan>(`/api/v1/plans/${id}`);
  return response.data;
}

export async function createPlan(data: PlanCreate): Promise<WorkoutPlan> {
  const response = await apiClient.post<WorkoutPlan>('/api/v1/plans', data);
  return response.data;
}

export async function duplicatePlan(id: string): Promise<WorkoutPlan> {
  const response = await apiClient.post<WorkoutPlan>(`/api/v1/plans/${id}/duplicate`);
  return response.data;
}

export async function getTemplates(params?: {
  page?: number;
  page_size?: number;
}): Promise<PaginatedResponse<WorkoutPlan>> {
  const response = await apiClient.get<PaginatedResponse<WorkoutPlan>>('/api/v1/plans/templates', {
    params,
  });
  return response.data;
}

export async function deletePlan(id: string): Promise<void> {
  await apiClient.delete(`/api/v1/plans/${id}`);
}

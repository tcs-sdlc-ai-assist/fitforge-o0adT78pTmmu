import type { BodyMetric, BodyMetricCreate, PaginatedResponse } from '../types';
import apiClient from './client';

export async function logMetric(data: BodyMetricCreate): Promise<BodyMetric> {
  const response = await apiClient.post<BodyMetric>('/api/v1/bodymetrics', data);
  return response.data;
}

export async function getMetrics(params?: {
  start_date?: string;
  end_date?: string;
  page?: number;
}): Promise<PaginatedResponse<BodyMetric>> {
  const response = await apiClient.get<PaginatedResponse<BodyMetric>>('/api/v1/bodymetrics', {
    params,
  });
  return response.data;
}

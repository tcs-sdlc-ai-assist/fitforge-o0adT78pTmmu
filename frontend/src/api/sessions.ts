import type { PaginatedResponse, Session, SessionCreate, SetLogCreate } from '../types';
import apiClient from './client';

export async function startSession(data: SessionCreate): Promise<Session> {
  const response = await apiClient.post<Session>('/api/v1/sessions', data);
  return response.data;
}

export async function logSet(sessionId: string, data: SetLogCreate): Promise<Session> {
  const response = await apiClient.patch<Session>(`/api/v1/sessions/${sessionId}/log`, data);
  return response.data;
}

export async function completeSession(sessionId: string): Promise<Session> {
  const response = await apiClient.post<Session>(`/api/v1/sessions/${sessionId}/complete`);
  return response.data;
}

export async function getSessions(params?: {
  page?: number;
  page_size?: number;
}): Promise<PaginatedResponse<Session>> {
  const response = await apiClient.get<PaginatedResponse<Session>>('/api/v1/sessions', {
    params,
  });
  return response.data;
}

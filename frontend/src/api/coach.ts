import type {
  AdherenceStats,
  CoachClientLink,
  LinkAcceptRequest,
  LinkRequest,
  PaginatedResponse,
  PlanAssignRequest,
  PlanAssignment,
} from '../types';
import apiClient from './client';

export async function initiateLink(data: LinkRequest): Promise<CoachClientLink> {
  const response = await apiClient.post<CoachClientLink>('/api/v1/coach/link', data);
  return response.data;
}

export async function acceptLink(data: LinkAcceptRequest): Promise<CoachClientLink> {
  const response = await apiClient.post<CoachClientLink>('/api/v1/coach/link/accept', data);
  return response.data;
}

export async function revokeLink(linkId: string): Promise<void> {
  await apiClient.delete(`/api/v1/coach/link/${linkId}`);
}

export async function assignPlan(data: PlanAssignRequest): Promise<PlanAssignment> {
  const response = await apiClient.post<PlanAssignment>('/api/v1/coach/assign-plan', data);
  return response.data;
}

export async function getClients(params?: {
  page?: number;
  page_size?: number;
}): Promise<PaginatedResponse<any>> {
  const response = await apiClient.get<PaginatedResponse<any>>('/api/v1/coach/clients', {
    params,
  });
  return response.data;
}

export async function getAdherence(clientId: string): Promise<AdherenceStats> {
  const response = await apiClient.get<AdherenceStats>(
    `/api/v1/coach/clients/${clientId}/adherence`,
  );
  return response.data;
}

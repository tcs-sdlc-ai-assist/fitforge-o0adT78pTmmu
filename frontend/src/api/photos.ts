import type { PaginatedResponse, ProgressPhoto } from '../types';
import apiClient from './client';

export async function uploadPhoto(formData: FormData): Promise<ProgressPhoto> {
  const response = await apiClient.post<ProgressPhoto>('/api/v1/progressphotos', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
}

export async function getPhotos(params?: {
  page?: number;
  page_size?: number;
}): Promise<PaginatedResponse<ProgressPhoto>> {
  const response = await apiClient.get<PaginatedResponse<ProgressPhoto>>(
    '/api/v1/progressphotos',
    { params },
  );
  return response.data;
}

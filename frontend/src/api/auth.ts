import type { LoginRequest, RegisterRequest, TokenResponse, User } from '../types';
import apiClient from './client';

export async function login(data: LoginRequest): Promise<TokenResponse> {
  const response = await apiClient.post<TokenResponse>('/api/v1/auth/login', data);
  return response.data;
}

export async function register(data: RegisterRequest): Promise<User> {
  const response = await apiClient.post<User>('/api/v1/auth/register', data);
  return response.data;
}

export async function getMe(): Promise<User> {
  const response = await apiClient.get<User>('/api/v1/auth/me');
  return response.data;
}

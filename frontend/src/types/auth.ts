export type UserRole = 'user' | 'coach' | 'admin';

export interface User {
  id: string;
  email: string;
  display_name: string;
  role: UserRole;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  display_name: string;
  role?: UserRole;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

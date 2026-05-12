export type UserRole = 'superadmin' | 'admin' | 'committee_head' | 'member';

export interface User {
  id?: string; // Angular-friendly ID
  _id?: string; // MongoDB-friendly ID
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  designation?: string;
  department?: string;
  avatar?: string;
  active?: boolean; // Alias for isActive
  isActive?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

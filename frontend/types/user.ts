import type { PageParams, RoleName } from './api';

export interface User {
  id: number;
  name: string;
  email: string;
  phoneNumber: string;
  dob: string | null;
  address: string | null;
  cifNumber: string;
  enabled: boolean;
  roles: RoleName[];
  createdAt: string;
}

export interface Session {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface Credentials {
  email: string;
  password: string;
}

export interface Registration extends Credentials {
  name: string;
  phoneNumber: string;
  dob: string;
  address?: string;
}

export interface NewUser extends Registration {
  roles: RoleName[];
}

export interface ProfileUpdate {
  name?: string;
  phoneNumber?: string;
  address?: string;
}

export interface PasswordChange {
  currentPassword: string;
  newPassword: string;
}

export interface UserFilter extends PageParams {
  search?: string;
  role?: RoleName;
  enabled?: boolean;
}

export interface LoginRecord {
  id: number;
  outcome: 'SUCCESS' | 'FAILURE';
  ipAddress: string | null;
  createdAt: string;
}

import type { Page, PageParams, RoleName } from '@/types/api';
import type { LoginRecord, NewUser, PasswordChange, ProfileUpdate, User, UserFilter } from '@/types/user';
import { http } from './http';

export const userService = {
  updateProfile: async (update: ProfileUpdate) => (await http.patch<User>('/users/me', update)).data,
  changePassword: async (change: PasswordChange) => {
    await http.put('/users/me/password', change);
  },
  getLoginHistory: async (params: PageParams) =>
    (await http.get<Page<LoginRecord>>('/users/me/login-history', { params })).data,
  search: async (params: UserFilter) => (await http.get<Page<User>>('/users', { params })).data,
  create: async (user: NewUser) => (await http.post<User>('/users', user)).data,
  setEnabled: async (id: number, enabled: boolean) =>
    (await http.patch<User>(`/users/${id}/status`, { enabled })).data,
  setRoles: async (id: number, roles: RoleName[]) => (await http.put<User>(`/users/${id}/roles`, { roles })).data,
};

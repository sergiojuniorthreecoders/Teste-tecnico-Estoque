import api from './api';
import { User, Role } from '@/types';

export const userService = {
  async list(): Promise<User[]> {
    const { data } = await api.get<User[]>('/admin/users');
    return data;
  },

  async updateRole(id: number, role: Role): Promise<User> {
    const { data } = await api.patch<User>(`/admin/users/${id}/role`, { role });
    return data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/admin/users/${id}`);
  },
};

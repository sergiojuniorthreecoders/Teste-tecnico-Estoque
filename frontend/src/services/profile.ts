import api from './api';

export interface Profile {
  id: number;
  username: string;
  displayName: string | null;
  role: string;
  avatarUrl: string | null;
  createdAt: string;
}

export const profileService = {
  async get(): Promise<Profile> {
    const { data } = await api.get<Profile>('/users/me');
    return data;
  },

  async updateProfile(displayName: string): Promise<Profile> {
    const { data } = await api.put<Profile>('/users/me', { displayName });
    return data;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await api.put('/users/me/password', { currentPassword, newPassword });
  },

  async uploadAvatar(file: File): Promise<Profile> {
    const form = new FormData();
    form.append('file', file);
    // Set Content-Type to null so axios drops the instance default ('application/json'),
    // letting the browser's XHR set 'multipart/form-data; boundary=...' automatically.
    const { data } = await api.post<Profile>('/users/me/avatar', form, {
      headers: { 'Content-Type': null },
    });
    return data;
  },
};

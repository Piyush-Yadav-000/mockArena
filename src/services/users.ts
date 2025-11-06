import { api } from './api';

export const userService = {
  getMyProfile: async () => {
    const response = await api.get('/users/me');
    return response.data;
  },

  getMyStats: async () => {
    const response = await api.get('/profiles/me');
    return response.data;
  },

  updateProfile: async (data: any) => {
    const response = await api.put('/profiles/me', data);
    return response.data;
  },

  getPublicProfile: async (username: string) => {
    const response = await api.get(`/profiles/${username}`);
    return response.data;
  },

  changePassword: async (data: { currentPassword: string; newPassword: string }) => {
    const response = await api.put('/users/change-password', data);
    return response.data;
  }
};

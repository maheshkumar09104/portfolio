import { api, setInMemoryToken } from './api';

export const authService = {
  async me() {
    const { data } = await api.get('/auth/me');
    return data.admin;
  },

  async login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    // Session is stored primarily in an HttpOnly cookie; keep token in memory only as fallback
    if (data.token) {
      setInMemoryToken(data.token);
    }
    return data.admin;
  },

  async logout() {
    try {
      await api.post('/auth/logout');
    } finally {
      setInMemoryToken(null);
    }
  },

  async changePassword(currentPassword, newPassword) {
    const { data } = await api.patch('/auth/password', { currentPassword, newPassword });
    return data;
  },

  async updateAccount(payload) {
    const { data } = await api.patch('/auth/account', payload);
    return data.admin;
  },
};

import { apiRequest, setAccessToken } from './api';

export const authService = {
  async register({ fullName, email, password }) {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ fullName, email, password }),
    });
    if (res?.data?.accessToken) {
      setAccessToken(res.data.accessToken);
    }
    return res.data;
  },

  async login({ email, password, expectedRole }) {
    const normalizedRole = expectedRole ? expectedRole.toUpperCase() : null;
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, expectedRole: normalizedRole }),
    });
    if (res?.data?.accessToken) {
      setAccessToken(res.data.accessToken);
    }
    return res.data;
  },

  async refresh() {
    const res = await apiRequest('/auth/refresh', { method: 'POST' }, false);
    if (res?.data?.accessToken) {
      setAccessToken(res.data.accessToken);
    }
    return res.data;
  },

  async logout() {
    try {
      await apiRequest('/auth/logout', { method: 'POST' }, false);
    } finally {
      setAccessToken(null);
    }
  },

  async me() {
    const res = await apiRequest('/auth/me');
    return res.data;
  },
};

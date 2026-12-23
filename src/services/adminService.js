import { apiRequest } from './api';

export const adminService = {
  getDashboard: async () => (await apiRequest('/admin/dashboard')).data,
  listUsers: async ({ role, status, search } = {}) => {
    const params = new URLSearchParams();
    if (role) params.set('role', role.toUpperCase());
    if (status) params.set('status', status.toUpperCase());
    if (search) params.set('search', search);
    const qs = params.toString();
    return (await apiRequest(`/admin/users${qs ? `?${qs}` : ''}`)).data || [];
  },
  updateUser: async (id, payload) =>
    (await apiRequest(`/admin/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) })).data,
  updateUserStatus: async (id, status) =>
    (
      await apiRequest(`/admin/users/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
    ).data,
  listApplications: async () => (await apiRequest('/admin/instructors/applications')).data || [],
  reviewApplication: async (appId, status, feedback) =>
    (
      await apiRequest(`/admin/instructors/applications/${appId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, feedback }),
      })
    ).data,
  listCourses: async ({ status, search } = {}) => {
    const params = new URLSearchParams();
    if (status) params.set('status', status.toUpperCase());
    if (search) params.set('search', search);
    const qs = params.toString();
    return (await apiRequest(`/admin/courses${qs ? `?${qs}` : ''}`)).data || [];
  },
  updateCourseStatus: async (courseId, status, feedback) =>
    (
      await apiRequest(`/admin/courses/${courseId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, feedback }),
      })
    ).data,
  listCategories: async () => (await apiRequest('/admin/categories')).data || [],
  createCategory: async (payload) =>
    (await apiRequest('/admin/categories', { method: 'POST', body: JSON.stringify(payload) })).data,
  updateCategory: async (id, payload) =>
    (await apiRequest(`/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) })).data,
  deleteCategory: async (id) =>
    apiRequest(`/admin/categories/${id}`, { method: 'DELETE' }),
  listEnrollments: async () => (await apiRequest('/admin/enrollments')).data || [],
  getReports: async () => (await apiRequest('/admin/reports')).data,
  listNotifications: async () => (await apiRequest('/admin/notifications')).data || [],
  sendNotification: async (payload) =>
    (await apiRequest('/admin/notifications', { method: 'POST', body: JSON.stringify(payload) })).data,
};

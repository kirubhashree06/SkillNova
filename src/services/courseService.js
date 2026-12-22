import { apiRequest } from './api';

export const courseService = {
  async listCategories() {
    const res = await apiRequest('/categories');
    return res.data || [];
  },

  async listCourses({ categoryId, level, search } = {}) {
    const params = new URLSearchParams();
    if (categoryId) params.set('categoryId', categoryId);
    if (level) params.set('level', level.toUpperCase());
    if (search) params.set('search', search);
    const qs = params.toString();
    const res = await apiRequest(`/courses${qs ? `?${qs}` : ''}`);
    return res.data || [];
  },

  async getCourseDetail(courseId) {
    const res = await apiRequest(`/courses/${courseId}`);
    return res.data;
  },
};

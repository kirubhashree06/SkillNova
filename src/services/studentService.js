import { apiRequest } from './api';

export const studentService = {
  getDashboard: async () => (await apiRequest('/students/dashboard')).data,
  updateProfile: async (payload) =>
    (await apiRequest('/students/profile', { method: 'PUT', body: JSON.stringify(payload) })).data,
  getEnrollments: async () => (await apiRequest('/students/enrollments')).data || [],
  enroll: async (courseId) =>
    (await apiRequest(`/students/enrollments/${courseId}`, { method: 'POST' })).data,
  getProgress: async () => (await apiRequest('/students/progress')).data || [],
  completeLesson: async (lessonId, notes) =>
    (
      await apiRequest(`/students/lessons/${lessonId}/complete`, {
        method: 'POST',
        body: JSON.stringify({ notes }),
      })
    ).data,
  getAssignments: async () => (await apiRequest('/students/assignments')).data || [],
  submitAssignment: async (assignmentId, payload) =>
    (
      await apiRequest(`/students/assignments/${assignmentId}/submit`, {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    ).data,
  getQuizzes: async () => (await apiRequest('/students/quizzes')).data || [],
  submitQuizAttempt: async (quizId, answers) =>
    (
      await apiRequest(`/students/quizzes/${quizId}/attempts`, {
        method: 'POST',
        body: JSON.stringify({ answers }),
      })
    ).data,
  getCertificates: async () => (await apiRequest('/students/certificates')).data || [],
  uploadFile: async (file, folder = 'general') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    return (await apiRequest('/files/upload', { method: 'POST', body: formData })).data;
  },
};

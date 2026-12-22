import { apiRequest } from './api';

export const instructorService = {
  getDashboard: async () => (await apiRequest('/instructors/dashboard')).data,
  getCourses: async () => (await apiRequest('/instructors/courses')).data || [],
  createCourse: async (payload) =>
    (await apiRequest('/instructors/courses', { method: 'POST', body: JSON.stringify(payload) })).data,
  updateCourse: async (courseId, payload) =>
    (await apiRequest(`/instructors/courses/${courseId}`, { method: 'PUT', body: JSON.stringify(payload) })).data,
  deleteCourse: async (courseId) =>
    apiRequest(`/instructors/courses/${courseId}`, { method: 'DELETE' }),
  submitCourseForApproval: async (courseId) =>
    (await apiRequest(`/instructors/courses/${courseId}/submit`, { method: 'POST' })).data,
  addLesson: async (courseId, payload) =>
    (await apiRequest(`/instructors/courses/${courseId}/lessons`, { method: 'POST', body: JSON.stringify(payload) })).data,
  updateLesson: async (lessonId, payload) =>
    (await apiRequest(`/instructors/lessons/${lessonId}`, { method: 'PUT', body: JSON.stringify(payload) })).data,
  deleteLesson: async (lessonId) =>
    apiRequest(`/instructors/lessons/${lessonId}`, { method: 'DELETE' }),
  getStudents: async () => (await apiRequest('/instructors/students')).data || [],
  getAssignments: async () => (await apiRequest('/instructors/assignments')).data || [],
  createAssignment: async (payload) =>
    (await apiRequest('/instructors/assignments', { method: 'POST', body: JSON.stringify(payload) })).data,
  getSubmissions: async () => (await apiRequest('/instructors/submissions')).data || [],
  gradeSubmission: async (submissionId, payload) =>
    (
      await apiRequest(`/instructors/submissions/${submissionId}/grade`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      })
    ).data,
  getQuizzes: async () => (await apiRequest('/instructors/quizzes')).data || [],
  createQuiz: async (payload) =>
    (await apiRequest('/instructors/quizzes', { method: 'POST', body: JSON.stringify(payload) })).data,
  updateQuiz: async (quizId, payload) =>
    (await apiRequest(`/instructors/quizzes/${quizId}`, { method: 'PUT', body: JSON.stringify(payload) })).data,
  deleteQuiz: async (quizId) =>
    apiRequest(`/instructors/quizzes/${quizId}`, { method: 'DELETE' }),
  getAnalytics: async () => (await apiRequest('/instructors/analytics')).data,
};

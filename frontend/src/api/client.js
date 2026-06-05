import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

const client = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refresh = localStorage.getItem('refresh_token');
      if (refresh) {
        try {
          const { data } = await axios.post(`${API_BASE}/auth/token/refresh/`, { refresh });
          localStorage.setItem('access_token', data.access);
          original.headers.Authorization = `Bearer ${data.access}`;
          return client(original);
        } catch {
          localStorage.clear();
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default client;

export const authAPI = {
  register: (data) => client.post('/auth/register/', data),
  login: (data) => client.post('/auth/login/', data),
  logout: (refresh) => client.post('/auth/logout/', { refresh }),
  me: () => client.get('/auth/me/'),
};

export const coursesAPI = {
  getAll: () => client.get('/courses/all/'),
  getMyCourses: () => client.get('/courses/my/'),
  getInstructorCourses: () => client.get('/courses/'),
  get: (id) => client.get(`/courses/${id}/`),
  create: (data) => client.post('/courses/', data),
  update: (id, data) => client.patch(`/courses/${id}/`, data),
  delete: (id) => client.delete(`/courses/${id}/`),
  enroll: (id) => client.post(`/courses/${id}/enroll/`),
  unenroll: (id, reason) => client.delete(`/courses/${id}/unenroll/`, { data: { reason } }),
  requestEnrollment: (id, data) => client.post(`/courses/${id}/request-enrollment/`, data),
  getMyRequests: () => client.get('/courses/my-requests/'),
  approveRequest: (reqId) => client.post(`/courses/requests/${reqId}/approve/`),
  rejectRequest: (reqId) => client.post(`/courses/requests/${reqId}/reject/`),
  getStudents: (id) => client.get(`/courses/${id}/students/`),
};

export const chaptersAPI = {
  list: (courseId) => client.get(`/courses/${courseId}/chapters/`),
  get: (courseId, chapterId) => client.get(`/courses/${courseId}/chapters/${chapterId}/`),
  create: (courseId, data) => client.post(`/courses/${courseId}/chapters/`, data),
  update: (courseId, chapterId, data) => client.patch(`/courses/${courseId}/chapters/${chapterId}/`, data),
  delete: (courseId, chapterId) => client.delete(`/courses/${courseId}/chapters/${chapterId}/`),
};

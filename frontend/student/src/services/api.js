import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Interceptor to attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  forgotPassword: (data) => api.post('/auth/forgot-password', data),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  deleteAccount: () => api.delete('/auth/account')
};

// Notes endpoints
export const notesAPI = {
  getAll: (params) => api.get('/notes', { params }),
  get: (id) => api.get(`/notes/${id}`),
  create: (data) => api.post('/notes', data, {
    headers: data instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {}
  }),
  update: (id, data) => api.put(`/notes/${id}`, data),
  delete: (id) => api.delete(`/notes/${id}`),
  generateSummary: (id) => api.post(`/notes/${id}/summary`)
};

// Chat endpoints
export const chatsAPI = {
  getAll: () => api.get('/chats'),
  get: (id) => api.get(`/chats/${id}`),
  create: () => api.post('/chats'),
  sendMessage: (id, data) => api.post(`/chats/${id}/message`, data),
  rename: (id, data) => api.put(`/chats/${id}`, data),
  delete: (id) => api.delete(`/chats/${id}`),
  search: (params) => api.get('/chats/search', { params })
};

// Quiz endpoints
export const quizzesAPI = {
  getAll: () => api.get('/quizzes'),
  get: (id) => api.get(`/quizzes/${id}`),
  generate: (data) => api.post('/quizzes/generate', data),
  submit: (id, data) => api.post(`/quizzes/${id}/submit`, data),
  delete: (id) => api.delete(`/quizzes/${id}`)
};

// Flashcard endpoints
export const flashcardsAPI = {
  getAll: () => api.get('/flashcards'),
  get: (id) => api.get(`/flashcards/${id}`),
  generate: (data) => api.post('/flashcards/generate', data),
  create: (data) => api.post('/flashcards', data),
  delete: (id) => api.delete(`/flashcards/${id}`)
};

// Study Plan endpoints
export const studyPlansAPI = {
  getAll: () => api.get('/study-plans'),
  get: (id) => api.get(`/study-plans/${id}`),
  generate: (data) => api.post('/study-plans/generate', data),
  updateGoal: (planId, goalId, data) => api.put(`/study-plans/${planId}/goals/${goalId}`, data),
  delete: (id) => api.delete(`/study-plans/${id}`)
};

// Feedback endpoints
export const feedbackAPI = {
  submit: (data) => api.post('/feedback', data),
  getMy: () => api.get('/feedback')
};

export default api;

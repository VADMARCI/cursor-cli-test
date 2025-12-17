import axios from 'axios';
import { useAuthStore } from './store';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for auth token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  register: (data: { email: string; username: string; password: string; displayName?: string }) =>
    api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
};

// Users
export const usersApi = {
  getStats: () => api.get('/users/stats'),
  updateProfile: (data: { displayName?: string; avatarUrl?: string }) =>
    api.patch('/users/profile', data),
};

// Vocabulary
export const vocabularyApi = {
  getAll: (params?: {
    skip?: number;
    take?: number;
    category?: string;
    jlptLevel?: string;
    search?: string;
  }) => api.get('/vocabulary', { params }),
  getById: (id: string) => api.get(`/vocabulary/${id}`),
  getHiragana: () => api.get('/vocabulary/hiragana'),
  getKatakana: () => api.get('/vocabulary/katakana'),
  getCategories: () => api.get('/vocabulary/categories'),
};

// Lessons
export const lessonsApi = {
  getAll: (params?: { category?: string; jlptLevel?: string }) => api.get('/lessons', { params }),
  getById: (id: string) => api.get(`/lessons/${id}`),
  start: (id: string) => api.post(`/lessons/${id}/start`),
  complete: (id: string) => api.post(`/lessons/${id}/complete`),
  getUserProgress: () => api.get('/lessons/user/progress'),
  getTasks: (id: string) => api.get(`/lessons/${id}/tasks`),
  submitTask: (lessonId: string, taskId: string, answer: string) =>
    api.post(`/lessons/${lessonId}/tasks/${taskId}/submit`, { answer }),
};

// Progress
export const progressApi = {
  get: () => api.get('/progress'),
  getStats: () => api.get('/progress/stats'),
  getReviewQueue: (limit?: number) => api.get('/progress/review-queue', { params: { limit } }),
  update: (data: { vocabularyId: string; isCorrect: boolean }) =>
    api.post('/progress/update', data),
};

// Quiz
export const quizApi = {
  getAll: (params?: { jlptLevel?: string; category?: string }) => api.get('/quiz', { params }),
  getById: (id: string) => api.get(`/quiz/${id}`),
  getPractice: (count?: number) => api.get('/quiz/practice', { params: { count } }),
  submit: (id: string, data: { answers: Record<string, string>; timeTaken?: number }) =>
    api.post(`/quiz/${id}/submit`, data),
  getAttempts: (quizId?: string) => api.get('/quiz/attempts/me', { params: { quizId } }),
};

// Kanji
export const kanjiApi = {
  getByLevel: (level: string, params?: { skip?: number; take?: number }) =>
    api.get(`/kanji/level/${level}`, { params }),
  getById: (id: string) => api.get(`/kanji/${id}`),
  getByCharacter: (character: string) => api.get(`/kanji/character/${character}`),
  getRadicalById: (id: string) => api.get(`/kanji/radical/${id}`),
  getRadicalByCharacter: (character: string) => api.get(`/kanji/radical/character/${character}`),
  getLevelCoverage: (level: string, userId?: string) =>
    api.get(`/kanji/coverage/${level}`, { params: { userId } }),
  updateProgress: (
    kanjiId: string,
    userId: string,
    data: {
      mastery?: number;
      meaningKnown?: boolean;
      readingKnown?: boolean;
      vocabKnown?: boolean;
    }
  ) => api.put(`/kanji/${kanjiId}/progress`, data, { params: { userId } }),
};

export default api;

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  username: string;
  displayName?: string;
  avatarUrl?: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),
    }),
    {
      name: 'nihongo-auth',
    }
  )
);

interface PracticeState {
  currentIndex: number;
  score: number;
  answers: Record<string, { isCorrect: boolean; answer: string }>;
  setCurrentIndex: (index: number) => void;
  incrementScore: () => void;
  addAnswer: (id: string, isCorrect: boolean, answer: string) => void;
  reset: () => void;
}

export const usePracticeStore = create<PracticeState>((set) => ({
  currentIndex: 0,
  score: 0,
  answers: {},
  setCurrentIndex: (index) => set({ currentIndex: index }),
  incrementScore: () => set((state) => ({ score: state.score + 1 })),
  addAnswer: (id, isCorrect, answer) =>
    set((state) => ({
      answers: { ...state.answers, [id]: { isCorrect, answer } },
    })),
  reset: () => set({ currentIndex: 0, score: 0, answers: {} }),
}));

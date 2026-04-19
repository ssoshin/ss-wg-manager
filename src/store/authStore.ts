import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

interface User {
  id: number;
  username: string;
  email: string;
  is_admin: boolean;
}

interface AuthStore {
  token: string | null;
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  verifyToken: () => Promise<boolean>;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isLoading: false,
      error: null,

      login: async (username: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await axios.post('/api/auth/login', { username, password });
          set({ token: response.data.token, user: response.data.user });
        } catch (error: any) {
          set({ error: error.response?.data?.error || 'Login failed' });
          throw error;
        } finally {
          set({ isLoading: false });
        }
      },

      logout: () => {
        set({ token: null, user: null });
      },

      verifyToken: async () => {
        const token = localStorage.getItem('authStore');
        if (!token) return false;

        try {
          const parsed = JSON.parse(token);
          const response = await axios.post('/api/auth/verify', {}, {
            headers: { Authorization: `Bearer ${parsed.state.token}` },
          });
          return response.data.valid;
        } catch {
          set({ token: null, user: null });
          return false;
        }
      },
    }),
    {
      name: 'authStore',
      partialize: (state) => ({ token: state.token, user: state.user }),
    }
  )
);

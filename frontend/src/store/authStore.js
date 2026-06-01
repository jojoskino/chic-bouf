import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isInitializing: true,
      login: (user, token) => set({ user, token, isAuthenticated: true, isInitializing: false }),
      logout: () => set({ user: null, token: null, isAuthenticated: false, isInitializing: false }),
      updateUser: (user) => set({ user }),
      setInitializing: (isInitializing) => set({ isInitializing }),
    }),
    { name: 'chic-bouf-auth', partialize: (state) => ({
      user: state.user,
      token: state.token,
      isAuthenticated: state.isAuthenticated,
    }) },
  )
);

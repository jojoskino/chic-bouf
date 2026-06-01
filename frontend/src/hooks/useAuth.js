import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/axios';
import { useAuthStore } from '../store/authStore';
import { useUiStore } from '../store/uiStore';

export const useAuth = () => {
  const navigate = useNavigate();
  const { user, token, isAuthenticated, isInitializing, login: setAuth, logout: clearAuth } =
    useAuthStore();
  const toast = useUiStore((s) => s.toast);

  const login = useCallback(
    async (email, password) => {
      const { data } = await api.post('/auth/login', { email, password });
      if (data.success) {
        setAuth(data.data.user, data.data.token);
        toast.success(data.message || 'Connexion réussie');
        navigate('/');
        return data.data;
      }
      throw new Error(data.message || 'Erreur de connexion');
    },
    [setAuth, navigate, toast]
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      /* ignore */
    }
    clearAuth();
    navigate('/login');
  }, [clearAuth, navigate]);

  return { user, token, isAuthenticated, isInitializing, login, logout };
};

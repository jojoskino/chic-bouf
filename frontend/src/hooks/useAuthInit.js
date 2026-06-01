import { useEffect, useState } from 'react';
import api from '../lib/axios';
import { useAuthStore } from '../store/authStore';

/**
 * Bootstrap auth au démarrage de l'app.
 * Doit être monté une seule fois (App.jsx) — pas seulement sur Login/Settings.
 */
export function useAuthInit() {
  const [hydrated, setHydrated] = useState(() => useAuthStore.persist.hasHydrated());
  const token = useAuthStore((s) => s.token);
  const setInitializing = useAuthStore((s) => s.setInitializing);
  const clearAuth = useAuthStore((s) => s.logout);

  useEffect(() => {
    if (hydrated) return;
    return useAuthStore.persist.onFinishHydration(() => setHydrated(true));
  }, [hydrated]);

  useEffect(() => {
    if (!hydrated) return;

    let cancelled = false;

    const verify = async () => {
      if (!token) {
        if (!cancelled) setInitializing(false);
        return;
      }

      try {
        const { data } = await api.get('/users/me');
        if (!cancelled && data.success) {
          useAuthStore.getState().updateUser(data.data);
        }
      } catch {
        if (!cancelled) clearAuth();
      } finally {
        if (!cancelled) setInitializing(false);
      }
    };

    verify();
    return () => { cancelled = true; };
  }, [hydrated, token, setInitializing, clearAuth]);
}

import { useState, useEffect, useCallback } from 'react';
import api from '../lib/axios';
import { db } from '../lib/db';
import { useUiStore } from '../store/uiStore';
import { mutate } from 'swr';

export const useSync = () => {
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [pendingCount, setPendingCount] = useState(0);
  const toast = useUiStore((s) => s.toast);

  const refreshPendingCount = useCallback(async () => {
    const count = await db.pendingOrders.count();
    setPendingCount(count);
  }, []);

  const syncNow = useCallback(async () => {
    if (!navigator.onLine) return 0;

    const pending = await db.pendingOrders.toArray();
    if (!pending.length) return 0;

    let synced = 0;
    try {
      const { data } = await api.post('/orders/sync', {
        orders: pending.map((p) => p.payload),
      });
      if (data.success) {
        synced = pending.length;
        await db.pendingOrders.clear();
        await refreshPendingCount();
        mutate(() => true);
        toast.success(`Connexion rétablie — ${synced} commande(s) synchronisée(s)`);
      }
    } catch {
      toast.error('Échec de la synchronisation — nouvel essai automatique');
    }
    return synced;
  }, [refreshPendingCount, toast]);

  useEffect(() => {
    refreshPendingCount();

    const handleOnline = () => {
      setIsOnline(true);
      syncNow();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const interval = setInterval(refreshPendingCount, 10000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, [syncNow, refreshPendingCount]);

  return { isOnline, pendingCount, syncNow };
};

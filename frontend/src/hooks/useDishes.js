import useSWR from 'swr';
import api from '../lib/axios';
import { db } from '../lib/db';

const fetcher = async (url) => {
  const { data } = await api.get(url);
  return data.success ? data.data : [];
};

export const useDishes = () => {
  const { data, error, isLoading, mutate } = useSWR('/dishes', fetcher, {
    revalidateOnFocus: true,
    dedupingInterval: 5000,
  });

  const cacheDishes = async (dishes) => {
    if (!dishes?.length) return;
    await db.dishesCache.bulkPut(
      dishes.map((d) => ({ ...d, updatedAt: Date.now() }))
    );
  };

  if (data) cacheDishes(data);

  return {
    dishes: data ?? [],
    isLoading,
    error,
    mutate,
    getFromCache: async () => db.dishesCache.toArray(),
  };
};

export const useCategories = () => {
  const { data, error, isLoading, mutate } = useSWR('/categories', fetcher);

  if (data?.length) {
    db.categoriesCache.bulkPut(data).catch(() => {});
  }

  return { categories: data ?? [], isLoading, error, mutate };
};

export const useTables = () => {
  const { data, error, isLoading, mutate } = useSWR('/tables', fetcher, {
    refreshInterval: 60000,
  });

  if (data?.length) {
    db.tablesCache.bulkPut(data).catch(() => {});
  }

  return { tables: data ?? [], isLoading, error, mutate };
};

export const useOrders = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  const url = query ? `/orders?${query}` : '/orders';
  const { data, error, isLoading, mutate } = useSWR(url, fetcher, {
    refreshInterval: params.kitchen ? 30000 : 0,
  });
  return { orders: data ?? [], isLoading, error, mutate };
};

export const useStock = () => {
  const { data, error, isLoading, mutate } = useSWR('/stock', fetcher);
  return { stock: data ?? [], isLoading, error, mutate };
};

export const useReports = (type, period) => {
  const url = period ? `/reports/${type}?period=${period}` : null;
  const { data, error, isLoading } = useSWR(url, fetcher);
  return { report: data ?? null, isLoading, error };
};

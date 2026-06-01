import { useState, useEffect } from 'react';
import api from '../lib/axios';
import { useOrders } from '../hooks/useDishes';
import { ORDER_STATUSES, DINING_TYPES } from '../lib/constants';
import { formatDate, timeAgo } from '../lib/utils';
import Button from '../components/ui/Button';
import { StatusBadge } from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import { useUiStore } from '../store/uiStore';

function ElapsedTimer({ createdAt }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 60000);
    return () => clearInterval(id);
  }, []);
  return <span>{timeAgo(createdAt)}</span>;
}

export default function Kitchen() {
  const toast = useUiStore((s) => s.toast);
  const [loadingId, setLoadingId] = useState(null);
  const { orders, isLoading, mutate } = useOrders({ kitchen: true, status: 'pending,in_preparation' });

  const filtered = (orders ?? [])
    .filter((o) => ['pending', 'in_preparation'].includes(o.status))
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

  const updateStatus = async (orderId, status) => {
    setLoadingId(orderId);
    try {
      const { data } = await api.post(`/orders/${orderId}/status`, { status });
      if (data.success) {
        toast.success(data.message || 'Statut mis à jour');
        mutate();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur');
    } finally {
      setLoadingId(null);
    }
  };

  const toggleDish = async (dishId) => {
    try {
      await api.patch(`/dishes/${dishId}/toggle`);
      toast.success('Disponibilité mise à jour');
    } catch {
      toast.error('Erreur lors du toggle');
    }
  };

  if (isLoading) return <Skeleton variant="card" count={4} />;

  return (
    <div className="min-h-full bg-bg-dark text-white -m-4 p-4">
      <h1 className="text-2xl font-display font-bold mb-6">Cuisine</h1>

      {!filtered.length ? (
        <p className="text-center text-gray-400 py-20 text-lg">Aucune commande en cours</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((order) => (
            <div key={order.id} className="bg-sidebar rounded-xl p-4 border border-white/10">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="text-2xl font-display font-bold text-primary">
                    {order.number ?? `#${order.id}`}
                  </p>
                  <p className="text-gray-400 text-sm">
                    {order.dining_type === 'dine_in'
                      ? `Table ${order.table?.number ?? order.table_id ?? '—'}`
                      : DINING_TYPES[order.dining_type] ?? order.dining_type}
                  </p>
                </div>
                <StatusBadge status={order.status} statusMap={ORDER_STATUSES} />
              </div>

              <p className="text-sm text-gray-400 mb-3">
                {formatDate(order.created_at)} · <ElapsedTimer createdAt={order.created_at} />
              </p>

              <ul className="space-y-2 mb-4 text-lg">
                {(order.items ?? []).map((item, i) => (
                  <li key={item.id ?? i} className="flex justify-between gap-2">
                    <span>
                      <strong>{item.quantity ?? 1}×</strong> {item.name ?? item.dish?.name ?? '—'}
                      {item.notes && <span className="block text-sm text-yellow-400 italic">→ {item.notes}</span>}
                    </span>
                    {item.dish_id && (
                      <button
                        type="button"
                        onClick={() => toggleDish(item.dish_id)}
                        className="text-xs text-gray-500 hover:text-white min-h-touch"
                      >
                        Rupture
                      </button>
                    )}
                  </li>
                ))}
              </ul>

              <div className="flex gap-2">
                {order.status === 'pending' && (
                  <Button
                    variant="secondary"
                    loading={loadingId === order.id}
                    onClick={() => updateStatus(order.id, 'in_preparation')}
                    className="flex-1"
                  >
                    En préparation
                  </Button>
                )}
                <Button
                  loading={loadingId === order.id}
                  onClick={() => updateStatus(order.id, 'ready')}
                  className="flex-1"
                >
                  Prêt
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

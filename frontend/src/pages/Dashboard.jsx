import { useAuthStore } from '../store/authStore';
import { useSync } from '../hooks/useSync';
import Card from '../components/ui/Card';
import { formatCurrency } from '../lib/utils';
import useSWR from 'swr';
import api from '../lib/axios';
import Skeleton from '../components/ui/Skeleton';

const fetcher = async (url) => {
  const { data } = await api.get(url);
  return data.success ? data.data : null;
};

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const { isOnline, pendingCount } = useSync();
  const { data: stats, isLoading } = useSWR('/dashboard/stats', fetcher);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-gray-900">Tableau de bord</h1>
        <p className="text-gray-500">Bienvenue, {user?.name ?? '—'}</p>
      </div>

      {!isOnline && (
        <Card className="border-status-warning bg-orange-50">
          <p className="text-sm font-medium text-orange-800">
            Mode hors ligne actif — {pendingCount} commande(s) en attente de sync
          </p>
        </Card>
      )}

      {isLoading ? (
        <Skeleton variant="card" count={4} className="grid grid-cols-2 lg:grid-cols-4 gap-4" />
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'CA du jour', value: formatCurrency(stats?.revenue_today ?? 0), icon: '💰' },
            { label: 'Commandes', value: stats?.orders_today ?? 0, icon: '📋' },
            { label: 'Tables occupées', value: stats?.occupied_tables ?? 0, icon: '🪑' },
            { label: 'Stock faible', value: stats?.low_stock_count ?? 0, icon: '⚠️' },
          ].map((item) => (
            <Card key={item.label}>
              <div className="flex items-center gap-3">
                <span className="text-2xl" aria-hidden="true">{item.icon}</span>
                <div>
                  <p className="text-xs text-gray-500">{item.label}</p>
                  <p className="text-xl font-bold">{item.value}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

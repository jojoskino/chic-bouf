import { useOrders } from '../hooks/useDishes';
import { usePermission } from '../hooks/usePermission';
import DataTable from '../components/ui/DataTable';
import { StatusBadge } from '../components/ui/Badge';
import { ORDER_STATUSES, DINING_TYPES } from '../lib/constants';
import { formatCurrency, formatDate } from '../lib/utils';

export default function Orders() {
  const { is } = usePermission();
  const params = is('serveur') ? { mine: true } : {};
  const { orders, isLoading } = useOrders(params);

  const columns = [
    { key: 'number', label: 'N° commande' },
    {
      key: 'status',
      label: 'Statut',
      render: (v) => <StatusBadge status={v} statusMap={ORDER_STATUSES} />,
    },
    {
      key: 'dining_type',
      label: 'Type',
      render: (v) => DINING_TYPES[v] ?? v ?? '—',
    },
    { key: 'total', label: 'Total', render: (v) => formatCurrency(v) },
    { key: 'created_at', label: 'Date', render: (v) => formatDate(v) },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-display font-bold">Commandes</h1>
      {is('serveur') && (
        <p className="text-sm text-gray-500">Affichage de vos commandes uniquement</p>
      )}
      <DataTable
        columns={columns}
        data={orders}
        isLoading={isLoading}
        emptyMessage="Aucune commande"
      />
    </div>
  );
}

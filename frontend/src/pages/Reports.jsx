import { useState } from 'react';
import { useReports } from '../hooks/useDishes';
import { usePermission } from '../hooks/usePermission';
import RevenueChart from '../components/reports/RevenueChart';
import DataTable from '../components/ui/DataTable';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { formatCurrency } from '../lib/utils';
import { PAYMENT_METHODS } from '../lib/constants';
import api from '../lib/axios';
import { useUiStore } from '../store/uiStore';

const TABS = [
  { id: 'revenue', label: 'CA' },
  { id: 'dishes', label: 'Ventes plats' },
  { id: 'cashier', label: 'Récap caissier' },
  { id: 'stock', label: 'Mouvements stock' },
  { id: 'credits', label: 'Créances' },
  { id: 'payments', label: 'Paiements/mode' },
];

const PERIODS = [
  { id: 'today', label: "Aujourd'hui" },
  { id: 'week', label: 'Cette semaine' },
  { id: 'month', label: 'Ce mois' },
  { id: 'custom', label: 'Personnalisé' },
];

export default function Reports() {
  const { isOneOf } = usePermission();
  const toast = useUiStore((s) => s.toast);
  const [tab, setTab] = useState('revenue');
  const [period, setPeriod] = useState('today');
  const { report, isLoading } = useReports(tab, period);
  const [closureCounts, setClosureCounts] = useState({});
  const [closureLoading, setClosureLoading] = useState(false);

  const exportFile = async (format) => {
    try {
      const { data } = await api.get(`/reports/${tab}/export?period=${period}&format=${format}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `rapport-${tab}.${format}`;
      a.click();
    } catch {
      toast.error('Erreur export');
    }
  };

  const handleClosure = async () => {
    setClosureLoading(true);
    try {
      const { data } = await api.post('/daily-closures', { counts: closureCounts });
      if (data.success) {
        const ecart = data.data?.variance ?? 0;
        if (ecart === 0) toast.success('Clôture OK — aucun écart');
        else toast.warning(`Clôture avec écart de ${formatCurrency(Math.abs(ecart))}`);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur clôture');
    } finally {
      setClosureLoading(false);
    }
  };

  const tableColumns = (report?.columns ?? []).map((c) => ({
    key: c.key,
    label: c.label,
    render: c.type === 'currency' ? (v) => formatCurrency(v) : undefined,
  }));

  if (!isOneOf(['boss', 'gerant', 'caissier'])) {
    return <p className="text-gray-500">Accès non autorisé</p>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold">Rapports</h1>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-full text-sm whitespace-nowrap min-h-touch ${
              tab === t.id ? 'bg-primary text-white' : 'bg-gray-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        {PERIODS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPeriod(p.id)}
            className={`px-3 py-1.5 rounded-lg text-sm ${
              period === p.id ? 'bg-primary text-white' : 'border border-gray-200'
            }`}
          >
            {p.label}
          </button>
        ))}
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => exportFile('csv')}>Export CSV</Button>
          <Button variant="secondary" size="sm" onClick={() => exportFile('pdf')}>Export PDF</Button>
        </div>
      </div>

      {(tab === 'revenue' || tab === 'dishes') && (
        <RevenueChart
          data={report?.chart ?? []}
          type={tab === 'dishes' ? 'bar' : 'line'}
          isLoading={isLoading}
        />
      )}

      <DataTable
        columns={tableColumns.length ? tableColumns : [
          { key: 'label', label: 'Libellé' },
          { key: 'value', label: 'Valeur', render: (v) => typeof v === 'number' ? formatCurrency(v) : v },
        ]}
        data={report?.rows ?? report?.data ?? []}
        isLoading={isLoading}
      />

      {isOneOf(['boss', 'gerant', 'caissier']) && (
        <div className="border-t pt-6">
          <h2 className="text-lg font-display font-semibold mb-4">Clôture de journée</h2>
          <div className="grid sm:grid-cols-2 gap-4 mb-4">
            {Object.entries(PAYMENT_METHODS).map(([key, cfg]) => (
              <Input
                key={key}
                label={`Comptage ${cfg.label}`}
                type="number"
                value={closureCounts[key] ?? ''}
                onChange={(e) => setClosureCounts({ ...closureCounts, [key]: e.target.value })}
              />
            ))}
          </div>
          <Button loading={closureLoading} onClick={handleClosure}>
            Clôturer la journée
          </Button>
        </div>
      )}
    </div>
  );
}

import { useState } from 'react';
import { useStock } from '../hooks/useDishes';
import { usePermission } from '../hooks/usePermission';
import DataTable from '../components/ui/DataTable';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { formatCurrency } from '../lib/utils';
import api from '../lib/axios';
import { useUiStore } from '../store/uiStore';

export default function Stock() {
  const { isOneOf } = usePermission();
  const canEdit = isOneOf(['boss', 'gerant']);
  const toast = useUiStore((s) => s.toast);
  const { stock, isLoading, mutate } = useStock();
  const [lowOnly, setLowOnly] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ item_id: '', type: 'in', quantity: '', reason: '' });

  const alertCount = (stock ?? []).filter((s) => s.quantity <= s.alert_threshold).length;

  const filtered = (stock ?? []).filter((s) => !lowOnly || s.quantity <= s.alert_threshold);

  const columns = [
    { key: 'name', label: 'Article' },
    {
      key: 'quantity',
      label: 'Quantité',
      render: (v, row) => (
        <span className={row.quantity <= row.alert_threshold ? 'text-status-danger font-bold' : ''}>
          {v ?? 0} {row.unit ?? ''}
        </span>
      ),
    },
    { key: 'alert_threshold', label: 'Seuil alerte' },
    {
      key: 'status',
      label: 'Statut',
      render: (_, row) =>
        row.quantity <= row.alert_threshold ? (
          <Badge variant="danger">Stock faible</Badge>
        ) : (
          <Badge variant="success">OK</Badge>
        ),
    },
  ];

  const handleMovement = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/stock/movements', form);
      if (data.success) {
        toast.success('Mouvement enregistré');
        setShowModal(false);
        mutate();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold">Stock</h1>
          {alertCount > 0 && (
            <Badge variant="danger" className="mt-1">{alertCount} article(s) en alerte</Badge>
          )}
        </div>
        {canEdit && (
          <Button onClick={() => setShowModal(true)}>Ajouter mouvement</Button>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} />
        Stock faible uniquement
      </label>

      <DataTable columns={columns} data={filtered} isLoading={isLoading} emptyMessage="Aucun article en stock" />

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Mouvement de stock">
        <form onSubmit={handleMovement} className="space-y-4">
          <div>
            <label className="text-sm text-gray-500">Article</label>
            <select
              value={form.item_id}
              onChange={(e) => setForm({ ...form, item_id: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 mt-1"
              required
            >
              <option value="">— Sélectionner —</option>
              {stock.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm text-gray-500">Type</label>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full border rounded-lg px-3 py-2 mt-1"
            >
              <option value="in">Entrée (livraison)</option>
              <option value="out">Sortie</option>
              <option value="adjustment">Ajustement</option>
            </select>
          </div>
          <Input
            label="Quantité"
            type="number"
            value={form.quantity}
            onChange={(e) => setForm({ ...form, quantity: e.target.value })}
          />
          <Input
            label="Motif"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
          />
          <Button type="submit" loading={loading} className="w-full">Enregistrer</Button>
        </form>
      </Modal>
    </div>
  );
}

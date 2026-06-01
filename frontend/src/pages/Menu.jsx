import { useState, useMemo } from 'react';
import { useDishes, useCategories } from '../hooks/useDishes';
import { usePermission } from '../hooks/usePermission';
import DataTable from '../components/ui/DataTable';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import ConfirmModal from '../components/shared/ConfirmModal';
import { formatCurrency } from '../lib/utils';
import api from '../lib/axios';
import { useUiStore } from '../store/uiStore';
import { useForm } from 'react-hook-form';

export default function Menu() {
  const { isOneOf } = usePermission();
  const canEdit = isOneOf(['boss', 'gerant']);
  const toast = useUiStore((s) => s.toast);
  const { dishes, isLoading, mutate } = useDishes();
  const { categories } = useCategories();
  const [showArchived, setShowArchived] = useState(false);
  const [filterCategory, setFilterCategory] = useState('all');
  const [editDish, setEditDish] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [archiveId, setArchiveId] = useState(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset } = useForm();

  const filtered = useMemo(() => {
    return (dishes ?? [])
      .filter((d) => showArchived || !d.is_archived)
      .filter((d) => filterCategory === 'all' || d.category_id === filterCategory);
  }, [dishes, showArchived, filterCategory]);

  const columns = [
    { key: 'name', label: 'Nom' },
    {
      key: 'category_id',
      label: 'Catégorie',
      render: (_, row) => categories.find((c) => c.id === row.category_id)?.name ?? '—',
    },
    { key: 'price', label: 'Prix', render: (v) => formatCurrency(v) },
    {
      key: 'is_available',
      label: 'Dispo',
      render: (v) => <Badge variant={v ? 'success' : 'danger'}>{v ? 'Oui' : 'Non'}</Badge>,
    },
    ...(canEdit
      ? [{
          key: 'actions',
          label: 'Actions',
          sortable: false,
          render: (_, row) => (
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => toggleAvailability(row)}>Toggle</Button>
              <Button size="sm" variant="secondary" onClick={() => openEdit(row)}>Modifier</Button>
              <Button size="sm" variant="danger" onClick={() => setArchiveId(row.id)}>Archiver</Button>
            </div>
          ),
        }]
      : []),
  ];

  const toggleAvailability = async (dish) => {
    try {
      await api.patch(`/dishes/${dish.id}/toggle`);
      toast.success('Disponibilité mise à jour');
      mutate();
    } catch {
      toast.error('Erreur');
    }
  };

  const openEdit = (dish) => {
    setEditDish(dish);
    reset(dish ?? {});
    setShowForm(true);
  };

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      const url = editDish ? `/dishes/${editDish.id}` : '/dishes';
      const method = editDish ? 'put' : 'post';
      const { data } = await api[method](url, values);
      if (data.success) {
        toast.success(data.message || 'Plat enregistré');
        setShowForm(false);
        mutate();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur');
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async () => {
    setLoading(true);
    try {
      await api.delete(`/dishes/${archiveId}`);
      toast.success('Plat archivé');
      setArchiveId(null);
      mutate();
    } catch {
      toast.error('Erreur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-display font-bold">Menu</h1>
        {canEdit && (
          <Button onClick={() => { setEditDish(null); reset({}); setShowForm(true); }}>
            Ajouter un plat
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value === 'all' ? 'all' : Number(e.target.value))}
          className="border rounded-lg px-3 py-2 text-sm"
        >
          <option value="all">Toutes catégories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} />
          Afficher archivés
        </label>
      </div>

      <DataTable columns={columns} data={filtered} isLoading={isLoading} emptyMessage="Aucun plat" />

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editDish ? 'Modifier le plat' : 'Nouveau plat'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Nom" {...register('name', { required: true })} />
          <div>
            <label className="text-sm text-gray-500">Catégorie</label>
            <select {...register('category_id')} className="w-full border rounded-lg px-3 py-2 mt-1">
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <Input label="Description" {...register('description')} />
          <Input label="Prix (F)" type="number" {...register('price')} />
          <Input label="Prix coût (F)" type="number" {...register('cost_price')} />
          <Input label="Temps préparation (min)" type="number" {...register('prep_time_min')} />
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register('is_available')} defaultChecked />
            Disponible
          </label>
          <Button type="submit" loading={loading} className="w-full">Enregistrer</Button>
        </form>
      </Modal>

      <ConfirmModal
        open={!!archiveId}
        onClose={() => setArchiveId(null)}
        onConfirm={handleArchive}
        message="Archiver ce plat ?"
        loading={loading}
      />
    </div>
  );
}

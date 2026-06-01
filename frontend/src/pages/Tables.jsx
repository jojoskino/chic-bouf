import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTables } from '../hooks/useDishes';
import TableMap from '../components/tables/TableMap';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Skeleton from '../components/ui/Skeleton';
import { formatCurrency, formatDate } from '../lib/utils';
import { TABLE_STATUSES } from '../lib/constants';
import api from '../lib/axios';
import { useUiStore } from '../store/uiStore';

export default function Tables() {
  const navigate = useNavigate();
  const toast = useUiStore((s) => s.toast);
  const { tables, isLoading, mutate } = useTables();
  const [activeZone, setActiveZone] = useState('all');
  const [selectedTable, setSelectedTable] = useState(null);
  const [showQR, setShowQR] = useState(false);

  const handleTableClick = (table) => {
    const status = table.status ?? 'libre';
    if (status === 'libre') {
      navigate(`/pos?table=${table.id}`);
    } else {
      setSelectedTable(table);
    }
  };

  const releaseTable = async () => {
    if (!selectedTable?.current_order?.id) return;
    try {
      await api.post(`/orders/${selectedTable.current_order.id}/status`, { status: 'paid' });
      toast.success('Table libérée');
      setSelectedTable(null);
      mutate();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Erreur');
    }
  };

  if (isLoading) return <Skeleton variant="card" count={6} />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-display font-bold">Tables</h1>
      <TableMap
        tables={tables}
        activeZone={activeZone}
        onZoneChange={setActiveZone}
        onTableClick={handleTableClick}
      />

      <Modal
        open={!!selectedTable}
        onClose={() => setSelectedTable(null)}
        title={`Table ${selectedTable?.number ?? '—'}`}
      >
        {selectedTable && (
          <div className="space-y-4">
            <p className="text-sm text-gray-500">
              Statut : {TABLE_STATUSES[selectedTable.status]?.label ?? selectedTable.status}
            </p>

            {selectedTable.status === 'occupee' && selectedTable.current_order && (
              <>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="font-medium">{selectedTable.current_order.number ?? '—'}</p>
                  <p className="text-primary font-bold">
                    {formatCurrency(selectedTable.current_order.total)}
                  </p>
                </div>
                <Button onClick={releaseTable} className="w-full">Libérer la table</Button>
              </>
            )}

            {selectedTable.status === 'reservee' && (
              <div className="bg-gray-50 rounded-lg p-4">
                <p>Réservation : {selectedTable.reservation?.guest_name ?? '—'}</p>
                <p className="text-sm text-gray-500">
                  {formatDate(selectedTable.reservation?.datetime)}
                </p>
              </div>
            )}

            <Button variant="secondary" onClick={() => setShowQR(true)} className="w-full">
              Voir QR
            </Button>
          </div>
        )}
      </Modal>

      <Modal open={showQR} onClose={() => setShowQR(false)} title="QR Code table">
        <div className="text-center py-8">
          <div className="w-48 h-48 mx-auto bg-gray-100 rounded-lg flex items-center justify-center">
            <span className="text-gray-400 text-sm">QR — Table {selectedTable?.number}</span>
          </div>
          <p className="text-xs text-gray-500 mt-4">Téléchargeable en PNG (à connecter à l'API)</p>
        </div>
      </Modal>
    </div>
  );
}

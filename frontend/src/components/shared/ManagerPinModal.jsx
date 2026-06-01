import { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';
import api from '../../lib/axios';
import { useUiStore } from '../../store/uiStore';

export default function ManagerPinModal() {
  const { open, onSuccess, reason } = useUiStore((s) => s.managerPinModal);
  const closeManagerPinModal = useUiStore((s) => s.closeManagerPinModal);
  const toast = useUiStore((s) => s.toast);
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/verify-pin', { pin });
      if (data.success) {
        closeManagerPinModal();
        onSuccess?.();
        setPin('');
      } else {
        toast.error('PIN incorrect');
      }
    } catch {
      toast.error('PIN incorrect');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={closeManagerPinModal} title="Validation gérant" critical size="sm">
      {reason && <p className="text-sm text-gray-600 mb-4">{reason}</p>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="PIN gérant (4 chiffres)"
          type="password"
          inputMode="numeric"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
          autoComplete="off"
        />
        <Button type="submit" loading={loading} disabled={pin.length !== 4} className="w-full">
          Valider
        </Button>
      </form>
    </Modal>
  );
}

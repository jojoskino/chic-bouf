import { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { PAYMENT_METHODS } from '../../lib/constants';
import { formatCurrency } from '../../lib/utils';
import api from '../../lib/axios';
import { useUiStore } from '../../store/uiStore';

export default function PaymentModal({ open, onClose, orderId, orderTotal = 0, payments = [], onSuccess }) {
  const toast = useUiStore((s) => s.toast);
  const [method, setMethod] = useState('cash');
  const [amount, setAmount] = useState('');
  const [phone, setPhone] = useState('');
  const [reference, setReference] = useState('');
  const [loading, setLoading] = useState(false);
  const [localPayments, setLocalPayments] = useState(payments);

  const paid = (localPayments ?? []).reduce((s, p) => s + (p.amount ?? 0), 0);
  const remaining = Math.max(0, (orderTotal ?? 0) - paid);
  const change = method === 'cash' && amount ? Math.max(0, Number(amount) - remaining) : 0;

  const handleAddPayment = async () => {
    const payAmount = Number(amount);
    if (!payAmount || payAmount <= 0) {
      toast.warning('Montant invalide');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        method,
        amount: payAmount,
        phone: phone || undefined,
        reference: reference || undefined,
      };
      const { data } = await api.post(`/orders/${orderId}/payments`, payload);
      if (data.success) {
        setLocalPayments((prev) => [...prev, data.data]);
        setAmount('');
        setPhone('');
        setReference('');
        toast.success('Paiement enregistré');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur de paiement';
      const code = error.response?.data?.code;
      if (code === 'MANAGER_PIN_REQUIRED') {
        useUiStore.getState().openManagerPinModal(() => handleAddPayment(), 'Validation gérant requise');
      } else {
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const newPaid = (localPayments ?? []).reduce((s, p) => s + (p.amount ?? 0), 0);
  const canValidate = newPaid >= (orderTotal ?? 0);

  return (
    <Modal open={open} onClose={onClose} title="Paiement" critical size="lg" className="max-sm:fixed max-sm:inset-0 max-sm:rounded-none max-sm:h-full">
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-4 text-center p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="text-xs text-gray-500">Total</p>
            <p className="font-bold">{formatCurrency(orderTotal)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Payé</p>
            <p className="font-bold text-status-success">{formatCurrency(newPaid)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Reste</p>
            <p className="font-bold text-primary">{formatCurrency(remaining)}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {Object.entries(PAYMENT_METHODS).map(([key, cfg]) => (
            <button
              key={key}
              type="button"
              onClick={() => setMethod(key)}
              className={`p-3 rounded-lg border text-sm font-medium min-h-touch ${
                method === key ? 'border-primary bg-primary/10 text-primary' : 'border-gray-200'
              }`}
            >
              <span className="block text-lg">{cfg.icon}</span>
              {cfg.label}
            </button>
          ))}
        </div>

        <Input
          label="Montant (F)"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        {method === 'cash' && change > 0 && (
          <div className="p-4 bg-status-success/10 rounded-lg text-center">
            <p className="text-sm text-gray-600">Monnaie à rendre</p>
            <p className="text-[32px] font-bold text-status-success">{formatCurrency(change)}</p>
          </div>
        )}

        {(method === 'flooz' || method === 'tmoney') && (
          <>
            <Input label="Numéro de téléphone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
            <Input label="Référence transaction" value={reference} onChange={(e) => setReference(e.target.value)} />
          </>
        )}

        <Button loading={loading} onClick={handleAddPayment} className="w-full">
          Ajouter paiement
        </Button>

        {localPayments?.length > 0 && (
          <div className="border-t pt-4">
            <p className="text-sm font-medium mb-2">Paiements effectués</p>
            <ul className="space-y-1 text-sm">
              {localPayments.map((p, i) => (
                <li key={p.id ?? i} className="flex justify-between">
                  <span>{PAYMENT_METHODS[p.method]?.label ?? p.method}</span>
                  <span>{formatCurrency(p.amount)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Button
          loading={loading}
          disabled={!canValidate}
          onClick={() => { onSuccess?.(); onClose?.(); }}
          className="w-full"
        >
          Valider
        </Button>
      </div>
    </Modal>
  );
}

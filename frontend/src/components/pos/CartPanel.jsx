import { useState } from 'react';
import { formatCurrency } from '../../lib/utils';
import { DINING_TYPES } from '../../lib/constants';
import Button from '../ui/Button';
import { usePermission } from '../../hooks/usePermission';
import { useUiStore } from '../../store/uiStore';
import { useTables } from '../../hooks/useDishes';

export default function CartPanel({
  items = [],
  totals,
  tableId,
  diningType,
  notes,
  discountPercent,
  onUpdateQuantity,
  onRemoveItem,
  onUpdateNotes,
  onUpdateItemNotes,
  onSetTable,
  onSetDiningType,
  onSetNotes,
  onSetDiscount,
  onSendKitchen,
  onPay,
  onNewOrder,
  isSubmitting,
}) {
  const { can, isOneOf } = usePermission();
  const { tables } = useTables();
  const openManagerPinModal = useUiStore((s) => s.openManagerPinModal);
  const [discountInput, setDiscountInput] = useState(String(discountPercent ?? 0));

  const handleDiscountChange = (val) => {
    const num = Math.min(100, Math.max(0, Number(val) || 0));
    setDiscountInput(String(num));
    if (num > 10 && isOneOf(['caissier'])) {
      openManagerPinModal(() => onSetDiscount?.(num), 'Remise supérieure à 10%');
    } else {
      onSetDiscount?.(num);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl border border-gray-100">
      <div className="p-4 border-b border-gray-100">
        <h2 className="font-display font-semibold text-lg">Panier</h2>
        {tableId && (
          <p className="text-sm text-gray-500">Table: {tables.find((t) => t.id === tableId)?.number ?? tableId}</p>
        )}
      </div>

      <div className="p-4 space-y-3 border-b border-gray-100">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Type de service</label>
          <select
            value={diningType ?? 'dine_in'}
            onChange={(e) => onSetDiningType?.(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm min-h-touch"
          >
            {Object.entries(DINING_TYPES).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </div>

        {diningType === 'dine_in' && (
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Table</label>
            <select
              value={tableId ?? ''}
              onChange={(e) => onSetTable?.(e.target.value ? Number(e.target.value) : null)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm min-h-touch"
            >
              <option value="">— Sélectionner —</option>
              {(tables ?? []).map((t) => (
                <option key={t.id} value={t.id}>{t.number ?? t.name ?? `T${t.id}`}</option>
              ))}
            </select>
          </div>
        )}

        {can('process_payment') && (
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Remise (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={discountInput}
              onChange={(e) => handleDiscountChange(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm min-h-touch"
            />
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {!items?.length ? (
          <p className="text-center text-gray-400 py-8">Panier vide</p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="border border-gray-100 rounded-lg p-3">
              <div className="flex justify-between items-start gap-2">
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{item.name ?? '—'}</p>
                  <p className="text-primary text-sm">{formatCurrency((item.price ?? 0) * (item.quantity ?? 0))}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity?.(item.id, (item.quantity ?? 1) - 1)}
                    className="w-8 h-8 rounded bg-gray-100 font-bold min-h-touch min-w-touch"
                    aria-label="Diminuer quantité"
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-medium">{item.quantity ?? 0}</span>
                  <button
                    type="button"
                    onClick={() => onUpdateQuantity?.(item.id, (item.quantity ?? 0) + 1)}
                    className="w-8 h-8 rounded bg-gray-100 font-bold min-h-touch min-w-touch"
                    aria-label="Augmenter quantité"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveItem?.(item.id)}
                    className="text-status-danger ml-1 min-h-touch min-w-touch"
                    aria-label="Supprimer"
                  >
                    🗑
                  </button>
                </div>
              </div>
              <input
                type="text"
                placeholder="Notes spéciales..."
                value={item.notes ?? ''}
                onChange={(e) => onUpdateItemNotes?.(item.id, e.target.value)}
                className="mt-2 w-full text-xs border border-gray-100 rounded px-2 py-1"
              />
            </div>
          ))
        )}
      </div>

      <div className="p-4 border-t border-gray-100 space-y-2">
        <textarea
          placeholder="Notes générales..."
          value={notes ?? ''}
          onChange={(e) => onSetNotes?.(e.target.value)}
          className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none"
          rows={2}
        />
        <div className="space-y-1 text-sm">
          <div className="flex justify-between"><span>Sous-total</span><span>{formatCurrency(totals?.subtotal)}</span></div>
          {(totals?.discount ?? 0) > 0 && (
            <div className="flex justify-between text-status-success"><span>Remise</span><span>-{formatCurrency(totals.discount)}</span></div>
          )}
          <div className="flex justify-between font-bold text-lg pt-1 border-t">
            <span>Total</span><span className="text-primary">{formatCurrency(totals?.total)}</span>
          </div>
        </div>
        <div className="grid gap-2 pt-2">
          <Button variant="secondary" loading={isSubmitting} onClick={onSendKitchen} disabled={!items?.length}>
            Envoyer en cuisine
          </Button>
          {can('process_payment') && (
            <Button loading={isSubmitting} onClick={onPay} disabled={!items?.length}>
              Payer
            </Button>
          )}
          <Button variant="ghost" onClick={onNewOrder} disabled={!items?.length}>
            Nouvelle commande
          </Button>
        </div>
      </div>
    </div>
  );
}

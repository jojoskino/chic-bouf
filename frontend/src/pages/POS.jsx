import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDishes, useCategories } from '../hooks/useDishes';
import { useCart } from '../hooks/useCart';
import DishGrid from '../components/pos/DishGrid';
import CartPanel from '../components/pos/CartPanel';
import PaymentModal from '../components/pos/PaymentModal';
import KOTPrint, { printKOT } from '../components/pos/KOTPrint';
import ConfirmModal from '../components/shared/ConfirmModal';
import Button from '../components/ui/Button';
import api from '../lib/axios';
import { useUiStore } from '../store/uiStore';
import { useCartStore } from '../store/cartStore';

export default function POS() {
  const [searchParams] = useSearchParams();
  const tableFromUrl = searchParams.get('table');
  const { dishes, isLoading } = useDishes();
  const { categories } = useCategories();
  const cart = useCart();
  const toast = useUiStore((s) => s.toast);
  const [showCart, setShowCart] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [kotOrder, setKotOrder] = useState(null);

  useEffect(() => {
    if (tableFromUrl && !cart.tableId) {
      cart.persistMeta({ tableId: Number(tableFromUrl) });
    }
  }, [tableFromUrl, cart.tableId, cart.persistMeta]);

  const handleSendKitchen = async () => {
    const order = await cart.submitOrder();
    if (order?.id) {
      try {
        await api.post(`/orders/${order.id}/status`, { status: 'pending' });
        setKotOrder(order);
        printKOT();
      } catch {
        setKotOrder(order);
        printKOT();
      }
    } else if (order) {
      setKotOrder(order);
      printKOT();
    }
  };

  const handlePay = async () => {
    let orderId = useCartStore.getState().currentOrderId;
    if (!orderId) {
      const order = await cart.submitOrder();
      orderId = order?.id;
      if (!orderId) {
        toast.warning('Créez d\'abord la commande (envoi cuisine)');
        return;
      }
    }
    setShowPayment(true);
  };

  const cartPanelProps = {
    items: cart.items,
    totals: cart.totals,
    tableId: cart.tableId,
    diningType: cart.diningType,
    notes: cart.notes,
    discountPercent: cart.discountPercent,
    onUpdateQuantity: cart.updateQuantity,
    onRemoveItem: cart.removeItem,
    onSetTable: (id) => cart.persistMeta({ tableId: id }),
    onSetDiningType: (type) => cart.persistMeta({ diningType: type }),
    onSetNotes: (n) => useCartStore.getState().setNotes(n),
    onSetDiscount: (d) => useCartStore.getState().setDiscountPercent(d),
    onUpdateItemNotes: cart.updateItemNotes,
    onSendKitchen: handleSendKitchen,
    onPay: handlePay,
    onNewOrder: () => setShowConfirmClear(true),
    isSubmitting: cart.isSubmitting,
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col">
      <h1 className="text-xl font-display font-bold mb-4">Point de vente</h1>

      <div className="flex-1 flex gap-4 min-h-0">
        <div className="flex-1 min-w-0">
          <DishGrid
            dishes={dishes}
            categories={categories}
            onAddDish={cart.addItem}
            isLoading={isLoading}
          />
        </div>

        <div className="hidden sm:block w-80 lg:w-96 flex-shrink-0">
          <CartPanel {...cartPanelProps} />
        </div>
      </div>

      <div className="sm:hidden fixed bottom-16 left-4 right-4 z-30">
        <Button size="lg" className="w-full shadow-lg" onClick={() => setShowCart(true)}>
          Panier ({cart.itemCount})
        </Button>
      </div>

      {showCart && (
        <div className="sm:hidden fixed inset-0 z-50 bg-black/50" onClick={() => setShowCart(false)}>
          <div
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-2xl max-h-[85vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b flex justify-between items-center">
              <h2 className="font-semibold">Panier</h2>
              <button type="button" onClick={() => setShowCart(false)} aria-label="Fermer">✕</button>
            </div>
            <div className="h-[calc(85vh-60px)]">
              <CartPanel {...cartPanelProps} />
            </div>
          </div>
        </div>
      )}

      <PaymentModal
        open={showPayment}
        onClose={() => setShowPayment(false)}
        orderId={useCartStore.getState().currentOrderId}
        orderTotal={cart.totals?.total}
        onSuccess={() => {
          toast.success('Paiement validé');
          cart.clearCart();
        }}
      />

      <ConfirmModal
        open={showConfirmClear}
        onClose={() => setShowConfirmClear(false)}
        onConfirm={() => { cart.clearCart(); setShowConfirmClear(false); }}
        message="Vider le panier et commencer une nouvelle commande ?"
        confirmLabel="Nouvelle commande"
      />

      <KOTPrint order={kotOrder} />
    </div>
  );
}

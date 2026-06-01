import { create } from 'zustand';

export const useCartStore = create((set, get) => ({
  cartId: null,
  items: [],
  tableId: null,
  diningType: 'dine_in',
  notes: '',
  discountPercent: 0,
  currentOrderId: null,
  setCartId: (cartId) => set({ cartId }),
  setItems: (items) => set({ items }),
  setTableId: (tableId) => set({ tableId }),
  setDiningType: (diningType) => set({ diningType }),
  setNotes: (notes) => set({ notes }),
  setDiscountPercent: (discountPercent) => set({ discountPercent }),
  setCurrentOrderId: (currentOrderId) => set({ currentOrderId }),
  reset: () =>
    set({
      cartId: null,
      items: [],
      tableId: null,
      diningType: 'dine_in',
      notes: '',
      discountPercent: 0,
      currentOrderId: null,
    }),
  getItemCount: () => get().items.reduce((sum, i) => sum + (i.quantity ?? 0), 0),
}));

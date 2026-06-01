import { useEffect, useState, useCallback } from 'react';
import api from '../lib/axios';
import { db } from '../lib/db';
import { useCartStore } from '../store/cartStore';
import { useUiStore } from '../store/uiStore';
import { generateUUID, calcCartTotals } from '../lib/utils';

const syncCartToStore = async (cartId) => {
  const items = await db.cartItems.where('cartId').equals(cartId).toArray();
  useCartStore.getState().setItems(items);
  useCartStore.getState().setCartId(cartId);
};

const getOrCreateCart = async () => {
  let cartId = useCartStore.getState().cartId;
  if (cartId) return cartId;

  const existing = await db.carts.where('syncStatus').equals('local').first();
  if (existing) {
    useCartStore.getState().setCartId(existing.id);
    useCartStore.getState().setTableId(existing.tableId);
    useCartStore.getState().setDiningType(existing.diningType ?? 'dine_in');
    await syncCartToStore(existing.id);
    return existing.id;
  }

  cartId = await db.carts.add({
    tableId: null,
    diningType: 'dine_in',
    syncStatus: 'local',
    createdAt: new Date().toISOString(),
  });
  useCartStore.getState().setCartId(cartId);
  return cartId;
};

export const useCart = () => {
  const store = useCartStore();
  const toast = useUiStore((s) => s.toast);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    getOrCreateCart().catch(console.error);
  }, []);

  const persistMeta = async (updates) => {
    const cartId = await getOrCreateCart();
    await db.carts.update(cartId, updates);
    if (updates.tableId !== undefined) store.setTableId(updates.tableId);
    if (updates.diningType !== undefined) store.setDiningType(updates.diningType);
  };

  const addItem = useCallback(
    async (dish, quantity = 1, notes = '') => {
      if (!dish?.is_available) return;
      const cartId = await getOrCreateCart();
      const existing = await db.cartItems
        .where({ cartId, dishId: dish.id })
        .first();

      if (existing) {
        await db.cartItems.update(existing.id, {
          quantity: existing.quantity + quantity,
          notes: notes || existing.notes,
        });
      } else {
        await db.cartItems.add({
          cartId,
          dishId: dish.id,
          name: dish.name ?? 'Plat inconnu',
          price: dish.price ?? 0,
          quantity,
          notes,
          prep_time_min: dish.prep_time_min ?? 0,
        });
      }
      await syncCartToStore(cartId);
      if (navigator.vibrate) navigator.vibrate(50);
    },
    []
  );

  const removeItem = useCallback(async (itemId) => {
    await db.cartItems.delete(itemId);
    await syncCartToStore(await getOrCreateCart());
  }, []);

  const updateQuantity = useCallback(async (itemId, quantity) => {
    if (quantity <= 0) {
      await db.cartItems.delete(itemId);
    } else {
      await db.cartItems.update(itemId, { quantity });
    }
    await syncCartToStore(await getOrCreateCart());
  }, []);

  const updateItemNotes = useCallback(async (itemId, notes) => {
    await db.cartItems.update(itemId, { notes });
    await syncCartToStore(await getOrCreateCart());
  }, []);

  const clearCart = useCallback(async () => {
    const cartId = store.cartId;
    if (cartId) {
      await db.cartItems.where('cartId').equals(cartId).delete();
      await db.carts.delete(cartId);
    }
    store.reset();
    await getOrCreateCart();
  }, [store]);

  const buildOrderPayload = () => {
    const offlineUuid = generateUUID();
    return {
      offline_uuid: offlineUuid,
      table_id: store.tableId,
      dining_type: store.diningType,
      notes: store.notes,
      discount_percent: store.discountPercent,
      items: store.items.map((i) => ({
        dish_id: i.dishId,
        quantity: i.quantity,
        notes: i.notes,
      })),
    };
  };

  const submitOrder = useCallback(async () => {
    if (!store.items.length) {
      toast.warning('Le panier est vide');
      return null;
    }
    setIsSubmitting(true);
    const payload = buildOrderPayload();

    try {
      if (navigator.onLine) {
        const { data } = await api.post('/orders', payload);
        if (data.success) {
          toast.success(data.message || 'Commande envoyée');
          store.setCurrentOrderId(data.data?.id);
          return data.data;
        }
      }
      throw new Error('offline');
    } catch (err) {
      await db.pendingOrders.add({
        offlineUuid: payload.offline_uuid,
        payload,
        createdAt: new Date().toISOString(),
        retryCount: 0,
      });
      toast.warning('Commande enregistrée localement — synchronisation à la reconnexion');
      return { id: null, offline_uuid: payload.offline_uuid, ...payload, status: 'pending' };
    } finally {
      setIsSubmitting(false);
    }
  }, [store, toast]);

  const totals = calcCartTotals(store.items, store.discountPercent);

  return {
    ...store,
    totals,
    isSubmitting,
    addItem,
    removeItem,
    updateQuantity,
    updateItemNotes,
    clearCart,
    submitOrder,
    persistMeta,
    itemCount: store.getItemCount(),
  };
};

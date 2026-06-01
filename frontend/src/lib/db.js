import Dexie from 'dexie';

export const db = new Dexie('ChicBoufDB');

db.version(1).stores({
  carts: '++id, tableId, diningType, syncStatus, createdAt',
  cartItems: '++id, cartId, dishId',
  pendingOrders: '++id, offlineUuid, createdAt, retryCount',
  dishesCache: 'id, categoryId, updatedAt',
  categoriesCache: 'id',
  tablesCache: 'id, status',
});

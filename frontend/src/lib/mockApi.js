import {
  MOCK_USERS,
  MOCK_CATEGORIES,
  MOCK_DISHES,
  MOCK_TABLES,
  MOCK_STOCK,
  MOCK_ORDERS,
  MANAGER_PIN,
} from './mockData';

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

let nextOrderId = 100;
let nextDishId = 100;
let orderSeq = 4;

const state = {
  users: [...MOCK_USERS],
  categories: [...MOCK_CATEGORIES],
  dishes: MOCK_DISHES.map((d) => ({ ...d })),
  tables: MOCK_TABLES.map((t) => ({ ...t, current_order: t.current_order ? { ...t.current_order } : undefined, reservation: t.reservation ? { ...t.reservation } : undefined })),
  stock: MOCK_STOCK.map((s) => ({ ...s })),
  orders: MOCK_ORDERS.map((o) => ({ ...o, items: o.items.map((i) => ({ ...i })), payments: [...(o.payments ?? [])] })),
  sessions: new Map(),
};

const ok = (data, message = 'OK') => ({ success: true, data, message });
const fail = (message, code) => ({ success: false, message, code });

const parseUrl = (config) => {
  const raw = config.url ?? '';
  const [pathPart, queryPart = ''] = raw.split('?');
  const pathname = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  return { pathname, searchParams: new URLSearchParams(queryPart) };
};

const getToken = (config) => {
  const auth = config.headers?.Authorization ?? config.headers?.authorization;
  return auth?.replace(/^Bearer\s+/i, '') ?? null;
};

const getSessionUser = (config) => {
  const token = getToken(config);
  if (!token) return null;
  if (state.sessions.has(token)) return state.sessions.get(token);

  // Restaurer la session mock après rechargement de page
  const match = token.match(/^mock-token-(\d+)-/);
  if (match) {
    const found = state.users.find((u) => u.id === Number(match[1]));
    if (found) {
      const { password, ...safeUser } = found;
      state.sessions.set(token, safeUser);
      return safeUser;
    }
  }
  return null;
};

const dishById = (id) => state.dishes.find((d) => d.id === Number(id));

const orderNumber = () => {
  const d = new Date();
  const date = d.toISOString().slice(0, 10).replace(/-/g, '');
  const seq = String(orderSeq++).padStart(4, '0');
  return `CMD-${date}-${seq}`;
};

const enrichOrderItems = (items) =>
  items.map((item, idx) => {
    const dish = dishById(item.dish_id);
    return {
      id: item.id ?? idx + 1,
      dish_id: item.dish_id,
      name: dish?.name ?? item.name ?? 'Plat inconnu',
      quantity: item.quantity ?? 1,
      notes: item.notes ?? '',
      prep_time_min: dish?.prep_time_min ?? 0,
    };
  });

const calcOrderTotal = (items, discountPercent = 0) => {
  const subtotal = items.reduce((s, i) => s + (dishById(i.dish_id)?.price ?? 0) * (i.quantity ?? 1), 0);
  return Math.round(subtotal * (1 - (discountPercent ?? 0) / 100));
};

const syncTableFromOrder = (order) => {
  if (!order.table_id) return;
  const table = state.tables.find((t) => t.id === order.table_id);
  if (!table) return;
  if (['pending', 'in_preparation', 'ready', 'served'].includes(order.status)) {
    table.status = 'occupee';
    table.current_order = { id: order.id, number: order.number, total: order.total };
  } else if (order.status === 'paid' || order.status === 'cancelled') {
    table.status = 'libre';
    table.current_order = undefined;
  }
};

async function handleRequest(config) {
  await delay();
  const { pathname, searchParams } = parseUrl(config);
  const method = (config.method ?? 'get').toLowerCase();
  const body = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : config.data ?? {};
  const user = getSessionUser(config);

  // ——— Auth ———
  if (method === 'post' && pathname === '/auth/login') {
    const found = state.users.find((u) => u.email === body.email && u.password === body.password);
    if (!found) return fail('Email ou mot de passe incorrect');
    const token = `mock-token-${found.id}-${Date.now()}`;
    const { password, ...safeUser } = found;
    state.sessions.set(token, safeUser);
    return ok({ user: safeUser, token }, 'Connexion réussie');
  }

  if (method === 'post' && pathname === '/auth/logout') {
    const token = getToken(config);
    if (token) state.sessions.delete(token);
    return ok(null, 'Déconnexion réussie');
  }

  if (method === 'post' && pathname === '/auth/refresh') {
    if (!user) return fail('Non authentifié', 401);
    return ok({ token: getToken(config) });
  }

  if (method === 'get' && pathname === '/users/me') {
    if (!user) return fail('Non authentifié', 401);
    return ok(user);
  }

  if (method === 'post' && pathname === '/auth/verify-pin') {
    if (body.pin === MANAGER_PIN) return ok({ valid: true }, 'PIN validé');
    return fail('PIN incorrect');
  }

  // Routes protégées
  if (!user && !pathname.startsWith('/auth/')) {
    return fail('Non authentifié', 401);
  }

  // ——— Dishes ———
  if (method === 'get' && pathname === '/dishes') {
    return ok(state.dishes.filter((d) => !d.is_archived));
  }

  if (method === 'post' && pathname === '/dishes') {
    const dish = { id: nextDishId++, is_available: true, is_archived: false, image: null, ...body };
    state.dishes.push(dish);
    return ok(dish, 'Plat créé');
  }

  const dishToggleMatch = pathname.match(/^\/dishes\/(\d+)\/toggle$/);
  if (method === 'patch' && dishToggleMatch) {
    const dish = dishById(dishToggleMatch[1]);
    if (!dish) return fail('Plat introuvable');
    dish.is_available = !dish.is_available;
    return ok(dish, 'Disponibilité mise à jour');
  }

  const dishIdMatch = pathname.match(/^\/dishes\/(\d+)$/);
  if (method === 'put' && dishIdMatch) {
    const dish = dishById(dishIdMatch[1]);
    if (!dish) return fail('Plat introuvable');
    Object.assign(dish, body);
    return ok(dish, 'Plat modifié');
  }

  if (method === 'delete' && dishIdMatch) {
    const dish = dishById(dishIdMatch[1]);
    if (!dish) return fail('Plat introuvable');
    dish.is_archived = true;
    return ok(null, 'Plat archivé');
  }

  // ——— Categories ———
  if (method === 'get' && pathname === '/categories') {
    return ok(state.categories);
  }

  // ——— Tables ———
  if (method === 'get' && pathname === '/tables') {
    return ok(state.tables);
  }

  // ——— Stock ———
  if (method === 'get' && pathname === '/stock') {
    return ok(state.stock);
  }

  if (method === 'post' && pathname === '/stock/movements') {
    const item = state.stock.find((s) => s.id === Number(body.item_id));
    if (!item) return fail('Article introuvable');
    const qty = Number(body.quantity) || 0;
    if (body.type === 'in') item.quantity += qty;
    else if (body.type === 'out') item.quantity = Math.max(0, item.quantity - qty);
    else item.quantity = qty;
    return ok(item, 'Mouvement enregistré');
  }

  // ——— Orders ———
  if (method === 'get' && pathname === '/orders') {
    let list = [...state.orders];
    if (searchParams.get('mine') === 'true' && user) {
      list = list.filter((o) => o.user_id === user.id);
    }
    const statusFilter = searchParams.get('status');
    if (statusFilter) {
      const statuses = statusFilter.split(',');
      list = list.filter((o) => statuses.includes(o.status));
    }
    return ok(list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
  }

  if (method === 'post' && pathname === '/orders') {
    const items = enrichOrderItems(body.items ?? []);
    const order = {
      id: nextOrderId++,
      number: orderNumber(),
      status: 'draft',
      dining_type: body.dining_type ?? 'dine_in',
      table_id: body.table_id ?? null,
      table: body.table_id ? { number: state.tables.find((t) => t.id === body.table_id)?.number } : null,
      user_id: user?.id,
      total: calcOrderTotal(body.items ?? [], body.discount_percent),
      notes: body.notes ?? '',
      created_at: new Date().toISOString(),
      items,
      payments: [],
      offline_uuid: body.offline_uuid,
    };
    state.orders.unshift(order);
    syncTableFromOrder({ ...order, status: 'pending' });
    return ok(order, 'Commande créée');
  }

  if (method === 'post' && pathname === '/orders/sync') {
    const synced = (body.orders ?? []).length;
    return ok({ synced }, `${synced} commande(s) synchronisée(s)`);
  }

  const orderStatusMatch = pathname.match(/^\/orders\/(\d+)\/status$/);
  if (method === 'post' && orderStatusMatch) {
    const order = state.orders.find((o) => o.id === Number(orderStatusMatch[1]));
    if (!order) return fail('Commande introuvable');
    order.status = body.status;
    syncTableFromOrder(order);
    return ok(order, 'Statut mis à jour');
  }

  const orderPaymentMatch = pathname.match(/^\/orders\/(\d+)\/payments$/);
  if (method === 'post' && orderPaymentMatch) {
    const order = state.orders.find((o) => o.id === Number(orderPaymentMatch[1]));
    if (!order) return fail('Commande introuvable');
    const payment = { id: Date.now(), ...body };
    order.payments = [...(order.payments ?? []), payment];
    return ok(payment, 'Paiement enregistré');
  }

  // ——— Dashboard ———
  if (method === 'get' && pathname === '/dashboard/stats') {
    const today = new Date().toDateString();
    const todayOrders = state.orders.filter((o) => new Date(o.created_at).toDateString() === today);
    return ok({
      revenue_today: todayOrders.filter((o) => o.status === 'paid').reduce((s, o) => s + o.total, 0)
        + todayOrders.filter((o) => o.status !== 'paid').reduce((s, o) => s + o.total, 0),
      orders_today: todayOrders.length,
      occupied_tables: state.tables.filter((t) => t.status === 'occupee').length,
      low_stock_count: state.stock.filter((s) => s.quantity <= s.alert_threshold).length,
    });
  }

  // ——— Reports ———
  const reportExportMatch = pathname.match(/^\/reports\/([\w-]+)\/export$/);
  if (method === 'get' && reportExportMatch) {
    return ok('Date,Libellé,Montant\n2026-06-01,CA,125000');
  }

  const reportMatch = pathname.match(/^\/reports\/([\w-]+)$/);
  if (method === 'get' && reportMatch) {
    const chart = [
      { date: '26/05', amount: 85000 },
      { date: '27/05', amount: 92000 },
      { date: '28/05', amount: 78000 },
      { date: '29/05', amount: 105000 },
      { date: '30/05', amount: 98000 },
      { date: '31/05', amount: 112000 },
      { date: '01/06', amount: 67000 },
    ];
    return ok({
      chart,
      rows: [
        { label: 'Espèces', value: 45000 },
        { label: 'Flooz', value: 12000 },
        { label: 'T-Money', value: 10000 },
      ],
    });
  }

  if (method === 'post' && pathname === '/daily-closures') {
    const counts = body.counts ?? {};
    const total = Object.values(counts).reduce((s, v) => s + (Number(v) || 0), 0);
    const expected = 67000;
    return ok({ variance: total - expected, total, expected }, 'Clôture enregistrée');
  }

  return fail(`Route mock non implémentée : ${method.toUpperCase()} ${pathname}`);
}

export async function mockAdapter(config) {
  const result = await handleRequest(config);
  const status = result.success ? 200 : result.code === 401 ? 401 : 400;

  if (!result.success) {
    const error = new Error(result.message);
    error.response = { status, data: result, config };
    throw error;
  }

  return {
    data: result,
    status,
    statusText: 'OK',
    headers: { 'content-type': 'application/json' },
    config,
  };
}

export const isMockMode = () => import.meta.env.VITE_USE_MOCK === 'true';

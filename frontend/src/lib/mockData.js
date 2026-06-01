/** Données de démo — contexte restaurant Togo / Afrique de l'Ouest */

export const MOCK_USERS = [
  { id: 1, email: 'boss@chic-bouf.tg', password: 'demo', name: 'Amévi Koffi', role: 'boss' },
  { id: 2, email: 'gerant@chic-bouf.tg', password: 'demo', name: 'Kofi Mensah', role: 'gerant' },
  { id: 3, email: 'caissier@chic-bouf.tg', password: 'demo', name: 'Abla Lawson', role: 'caissier' },
  { id: 4, email: 'serveur@chic-bouf.tg', password: 'demo', name: 'Yao Tetteh', role: 'serveur' },
  { id: 5, email: 'cuisinier@chic-bouf.tg', password: 'demo', name: 'Mawuli Agbeko', role: 'cuisinier' },
];

export const MOCK_CATEGORIES = [
  { id: 1, name: 'Entrées', sort_order: 1 },
  { id: 2, name: 'Plats', sort_order: 2 },
  { id: 3, name: 'Boissons', sort_order: 3 },
];

export const MOCK_DISHES = [
  { id: 1, category_id: 1, name: 'Alloco', description: 'Banane plantain frite', price: 1500, cost_price: 600, prep_time_min: 10, is_available: true, is_archived: false, image: null },
  { id: 2, category_id: 1, name: 'Salade de chou', description: 'Chou carotte vinaigrette', price: 1200, cost_price: 400, prep_time_min: 5, is_available: true, is_archived: false, image: null },
  { id: 3, category_id: 2, name: 'Riz Jollof', description: 'Riz épicé au poulet', price: 2500, cost_price: 1200, prep_time_min: 25, is_available: true, is_archived: false, image: null },
  { id: 4, category_id: 2, name: 'Fufu + sauce graine', description: 'Fufu de manioc', price: 3000, cost_price: 1400, prep_time_min: 30, is_available: true, is_archived: false, image: null },
  { id: 5, category_id: 2, name: 'Poisson braisé', description: 'Tilapia braisé + attiéké', price: 3500, cost_price: 1800, prep_time_min: 35, is_available: true, is_archived: false, image: null },
  { id: 6, category_id: 2, name: 'Poulet DG', description: 'Poulet Directeur Général', price: 4000, cost_price: 2000, prep_time_min: 30, is_available: false, is_archived: false, image: null },
  { id: 7, category_id: 3, name: 'Bissap', description: 'Jus d\'hibiscus', price: 800, cost_price: 250, prep_time_min: 2, is_available: true, is_archived: false, image: null },
  { id: 8, category_id: 3, name: 'Flag', description: 'Bière locale', price: 1000, cost_price: 600, prep_time_min: 1, is_available: true, is_archived: false, image: null },
  { id: 9, category_id: 3, name: 'Eau minérale', description: '1,5 L', price: 500, cost_price: 200, prep_time_min: 1, is_available: true, is_archived: false, image: null },
];

export const MOCK_TABLES = [
  { id: 1, number: 'T01', zone: 'Salle', covers: 4, status: 'libre' },
  { id: 2, number: 'T02', zone: 'Salle', covers: 4, status: 'occupee', current_order: { id: 1, number: 'CMD-20260601-0001', total: 7500 } },
  { id: 3, number: 'T03', zone: 'Salle', covers: 2, status: 'libre' },
  { id: 4, number: 'T04', zone: 'Salle', covers: 6, status: 'reservee', reservation: { guest_name: 'M. Akakpo', datetime: new Date(Date.now() + 3600000).toISOString() } },
  { id: 5, number: 'T05', zone: 'Terrasse', covers: 4, status: 'libre' },
  { id: 6, number: 'T06', zone: 'Terrasse', covers: 4, status: 'occupee', current_order: { id: 2, number: 'CMD-20260601-0002', total: 4300 } },
  { id: 7, number: 'T07', zone: 'Terrasse', covers: 2, status: 'libre' },
  { id: 8, number: 'B01', zone: 'Bar', covers: 2, status: 'libre' },
  { id: 9, number: 'B02', zone: 'Bar', covers: 2, status: 'libre' },
];

export const MOCK_STOCK = [
  { id: 1, name: 'Riz', unit: 'kg', quantity: 45, alert_threshold: 10 },
  { id: 2, name: 'Poulet', unit: 'kg', quantity: 8, alert_threshold: 10 },
  { id: 3, name: 'Tomates', unit: 'kg', quantity: 15, alert_threshold: 5 },
  { id: 4, name: 'Huile', unit: 'L', quantity: 3, alert_threshold: 5 },
  { id: 5, name: 'Plantain', unit: 'kg', quantity: 20, alert_threshold: 8 },
];

const now = new Date();
const mins = (m) => new Date(now.getTime() - m * 60000).toISOString();

export const MOCK_ORDERS = [
  {
    id: 1,
    number: 'CMD-20260601-0001',
    status: 'in_preparation',
    dining_type: 'dine_in',
    table_id: 2,
    table: { number: 'T02' },
    user_id: 4,
    total: 7500,
    notes: '',
    created_at: mins(12),
    items: [
      { id: 1, dish_id: 3, name: 'Riz Jollof', quantity: 2, notes: 'Peu pimenté', prep_time_min: 25 },
      { id: 2, dish_id: 7, name: 'Bissap', quantity: 2, notes: '', prep_time_min: 2 },
    ],
    payments: [],
  },
  {
    id: 2,
    number: 'CMD-20260601-0002',
    status: 'pending',
    dining_type: 'dine_in',
    table_id: 6,
    table: { number: 'T06' },
    user_id: 4,
    total: 4300,
    notes: 'Sans oignon',
    created_at: mins(5),
    items: [
      { id: 3, dish_id: 5, name: 'Poisson braisé', quantity: 1, notes: '', prep_time_min: 35 },
      { id: 4, dish_id: 9, name: 'Eau minérale', quantity: 1, notes: '', prep_time_min: 1 },
    ],
    payments: [],
  },
  {
    id: 3,
    number: 'CMD-20260601-0003',
    status: 'paid',
    dining_type: 'takeaway',
    table_id: null,
    user_id: 3,
    total: 2500,
    notes: '',
    created_at: mins(45),
    items: [{ id: 5, dish_id: 3, name: 'Riz Jollof', quantity: 1, notes: '', prep_time_min: 25 }],
    payments: [{ id: 1, method: 'cash', amount: 2500 }],
  },
];

export const MANAGER_PIN = '1234';

export const DEMO_ACCOUNTS = MOCK_USERS.map(({ email, role, name }) => ({
  email,
  password: 'demo',
  role,
  name,
}));

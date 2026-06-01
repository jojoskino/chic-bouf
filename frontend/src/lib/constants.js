export const ORDER_STATUSES = {
  draft: { label: 'Brouillon', color: 'neutral' },
  pending: { label: 'En attente', color: 'info' },
  in_preparation: { label: 'En préparation', color: 'warning' },
  ready: { label: 'Prêt', color: 'success' },
  served: { label: 'Servi', color: 'info' },
  paid: { label: 'Payé', color: 'success' },
  cancelled: { label: 'Annulé', color: 'danger' },
};

export const PAYMENT_METHODS = {
  cash: { label: 'Espèces', icon: '💵' },
  flooz: { label: 'Flooz (Moov Money)', icon: '📱' },
  tmoney: { label: 'T-Money / Mixx-yas', icon: '📱' },
  credit: { label: 'Crédit (doit)', icon: '📋' },
};

export const TABLE_STATUSES = {
  libre: { label: 'Libre', color: 'status-success' },
  occupee: { label: 'Occupée', color: 'status-warning' },
  reservee: { label: 'Réservée', color: 'status-danger' },
};

export const ROLES = ['boss', 'gerant', 'caissier', 'serveur', 'cuisinier'];

export const DINING_TYPES = {
  dine_in: 'Sur place',
  takeaway: 'À emporter',
  delivery: 'Livraison',
};

export const ROLE_PERMISSIONS = {
  boss: ['*'],
  gerant: ['manage_menu', 'manage_stock', 'view_reports', 'process_payment', 'manage_users'],
  caissier: ['process_payment', 'view_cashier_report'],
  serveur: ['create_order'],
  cuisinier: ['toggle_dish_availability', 'view_stock'],
};

export const NAV_ITEMS = [
  { path: '/', label: 'Accueil', icon: '🏠', roles: ROLES },
  { path: '/pos', label: 'Caisse', icon: '🛒', roles: ['boss', 'gerant', 'caissier', 'serveur'] },
  { path: '/kitchen', label: 'Cuisine', icon: '🍳', roles: ['boss', 'gerant', 'cuisinier'] },
  { path: '/tables', label: 'Tables', icon: '🪑', roles: ROLES },
  { path: '/orders', label: 'Commandes', icon: '📋', roles: ROLES },
  { path: '/menu', label: 'Menu', icon: '📖', roles: ROLES },
  { path: '/stock', label: 'Stock', icon: '📦', roles: ['boss', 'gerant', 'cuisinier'] },
  { path: '/reports', label: 'Rapports', icon: '📊', roles: ['boss', 'gerant', 'caissier'] },
  { path: '/settings', label: 'Paramètres', icon: '⚙️', roles: ['boss', 'gerant'] },
];

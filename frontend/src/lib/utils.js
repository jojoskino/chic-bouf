export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '—';
  return new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + ' F';
};

export const formatDate = (date, withTime = true) => {
  if (!date) return '—';
  const d = new Date(date);
  const options = {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Africa/Lome',
  };
  if (withTime) {
    options.hour = '2-digit';
    options.minute = '2-digit';
  }
  return d.toLocaleDateString('fr-FR', options);
};

export const generateUUID = () => crypto.randomUUID();

export const timeAgo = (date) => {
  if (!date) return '—';
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'à l\'instant';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  return `il y a ${days} j`;
};

export const truncate = (str, length = 30) =>
  str?.length > length ? str.slice(0, length) + '...' : str ?? '—';

export const cn = (...classes) => classes.filter(Boolean).join(' ');

export const debounce = (fn, delay = 300) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

export const getDishImageUrl = (dish) => {
  if (!dish?.image) return '/icons/placeholder-dish.svg';
  const base = import.meta.env.VITE_API_URL?.replace('/api/v1', '') || 'http://localhost';
  return `${base}/storage/dishes/${dish.image}`;
};

export const calcCartTotals = (items, discountPercent = 0, taxRate = 0) => {
  const subtotal = (items ?? []).reduce(
    (sum, item) => sum + (item.price ?? 0) * (item.quantity ?? 0),
    0
  );
  const discount = Math.round(subtotal * (discountPercent / 100));
  const afterDiscount = subtotal - discount;
  const tax = Math.round(afterDiscount * (taxRate / 100));
  const total = afterDiscount + tax;
  return { subtotal, discount, tax, total };
};

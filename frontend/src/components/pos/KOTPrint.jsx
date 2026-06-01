import { formatDate } from '../../lib/utils';

export default function KOTPrint({ order, restaurantName = 'CHIC-BOUF' }) {
  if (!order) return null;

  const items = order.items ?? order.order_items ?? [];
  const prepTime = items.reduce((s, i) => s + (i.prep_time_min ?? i.dish?.prep_time_min ?? 0), 0);
  const tableLabel = order.table?.number ?? order.table_number ?? (order.dining_type === 'takeaway' ? 'À EMPORTER' : '—');

  return (
    <div className="hidden print:block print-only" id="kot-print">
      <div className="kot-title">{restaurantName}</div>
      <div className="kot-title">BON DE COMMANDE CUISINE</div>
      <div className="kot-separator" />
      <p>Commande: {order.number ?? order.id ?? '—'}</p>
      <p>Heure: {formatDate(order.created_at ?? new Date())}</p>
      <p className="kot-table">Table: {tableLabel}</p>
      <div className="kot-separator" />
      {items.map((item, i) => (
        <div key={item.id ?? i} className="kot-item">
          <p>{item.quantity ?? 1} × {(item.name ?? item.dish?.name ?? 'Plat').toUpperCase()}</p>
          {item.notes && <p className="kot-note">→ {item.notes}</p>}
        </div>
      ))}
      <div className="kot-separator" />
      <p>Temps estimé: {prepTime} min</p>
      <div className="kot-separator" />
    </div>
  );
}

export const printKOT = () => {
  setTimeout(() => window.print(), 100);
};

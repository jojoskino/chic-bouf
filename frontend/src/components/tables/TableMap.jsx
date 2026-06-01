import { TABLE_STATUSES } from '../../lib/constants';
import { formatCurrency } from '../../lib/utils';
import { cn } from '../../lib/utils';

const statusColors = {
  libre: 'bg-status-success/20 border-status-success',
  occupee: 'bg-status-warning/20 border-status-warning',
  reservee: 'bg-status-danger/20 border-status-danger',
};

export default function TableMap({ tables = [], zones = [], activeZone, onZoneChange, onTableClick }) {
  const zoneList = zones?.length
    ? zones
    : [...new Set((tables ?? []).map((t) => t.zone ?? 'Salle'))];

  const filtered = (tables ?? []).filter(
    (t) => !activeZone || activeZone === 'all' || (t.zone ?? 'Salle') === activeZone
  );

  return (
    <div>
      <div className="flex gap-2 overflow-x-auto mb-4 pb-1">
        <button
          type="button"
          onClick={() => onZoneChange?.('all')}
          className={cn(
            'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap min-h-touch',
            activeZone === 'all' ? 'bg-primary text-white' : 'bg-gray-100'
          )}
        >
          Toutes
        </button>
        {zoneList.map((zone) => (
          <button
            key={zone}
            type="button"
            onClick={() => onZoneChange?.(zone)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap min-h-touch',
              activeZone === zone ? 'bg-primary text-white' : 'bg-gray-100'
            )}
          >
            {zone}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        {filtered.map((table) => {
          const status = table.status ?? 'libre';
          const cfg = TABLE_STATUSES[status] ?? TABLE_STATUSES.libre;
          return (
            <button
              key={table.id}
              type="button"
              onClick={() => onTableClick?.(table)}
              className={cn(
                'p-4 rounded-xl border-2 text-left min-h-[100px] transition-transform active:scale-95',
                statusColors[status] ?? statusColors.libre
              )}
              aria-label={`Table ${table.number ?? table.id}, ${cfg.label}`}
            >
              <p className="text-2xl font-display font-bold">{table.number ?? `T${table.id}`}</p>
              <p className="text-xs text-gray-600 mt-1">{cfg.label}</p>
              {table.covers != null && (
                <p className="text-xs text-gray-500">{table.covers} couverts</p>
              )}
              {status === 'occupee' && table.current_order && (
                <p className="text-xs mt-2 font-medium">
                  {table.current_order.number ?? '—'} · {formatCurrency(table.current_order.total)}
                </p>
              )}
            </button>
          );
        })}
      </div>

      {!filtered.length && (
        <p className="text-center text-gray-500 py-12">Aucune table dans cette zone</p>
      )}
    </div>
  );
}

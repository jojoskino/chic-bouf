import { useState, useMemo } from 'react';
import Skeleton from './Skeleton';
import Badge from './Badge';
import { cn } from '../../lib/utils';

export default function DataTable({
  columns = [],
  data = [],
  isLoading = false,
  emptyMessage = 'Aucune donnée sur cette période',
  pageSize = 10,
  sortable = true,
  className,
}) {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(0);

  const sorted = useMemo(() => {
    const rows = [...(data ?? [])];
    if (!sortKey) return rows;
    return rows.sort((a, b) => {
      const av = a[sortKey] ?? '';
      const bv = b[sortKey] ?? '';
      const cmp = av < bv ? -1 : av > bv ? 1 : 0;
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paged = sorted.slice(page * pageSize, (page + 1) * pageSize);

  const handleSort = (key) => {
    if (!sortable) return;
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  if (isLoading) return <Skeleton variant="table-row" count={6} className={className} />;

  if (!data?.length) {
    return (
      <div className={cn('text-center py-12 text-gray-500', className)}>
        <div className="text-4xl mb-3" aria-hidden="true">📭</div>
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={cn('overflow-x-auto', className)}>
      <table className="w-full text-sm text-left">
        <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn('px-4 py-3 font-medium', sortable && col.sortable !== false && 'cursor-pointer select-none')}
                onClick={() => col.sortable !== false && handleSort(col.key)}
              >
                {col.label}
                {sortKey === col.key && (sortDir === 'asc' ? ' ↑' : ' ↓')}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {paged.map((row, idx) => (
            <tr key={row.id ?? idx} className="hover:bg-gray-50">
              {columns.map((col) => (
                <td key={col.key} className="px-4 py-3">
                  {col.render
                    ? col.render(row[col.key], row)
                    : col.badge
                      ? <Badge variant={col.badge(row[col.key])?.color}>{col.badge(row[col.key])?.label ?? row[col.key] ?? '—'}</Badge>
                      : row[col.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
          <span className="text-sm text-gray-500">
            Page {page + 1} / {totalPages} ({sorted.length} éléments)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 rounded border text-sm disabled:opacity-50 min-h-touch"
            >
              Précédent
            </button>
            <button
              type="button"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 rounded border text-sm disabled:opacity-50 min-h-touch"
            >
              Suivant
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

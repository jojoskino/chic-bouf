import { useState, useMemo, useCallback } from 'react';
import { formatCurrency, getDishImageUrl, debounce } from '../../lib/utils';
import Badge from '../ui/Badge';
import Skeleton from '../ui/Skeleton';
import { cn } from '../../lib/utils';

export default function DishGrid({ dishes = [], categories = [], onAddDish, isLoading }) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [addedId, setAddedId] = useState(null);

  const debouncedSetSearch = useCallback(
    debounce((val) => setDebouncedSearch(val), 300),
    []
  );

  const handleSearch = (e) => {
    setSearch(e.target.value);
    debouncedSetSearch(e.target.value);
  };

  const filtered = useMemo(() => {
    return (dishes ?? [])
      .filter((d) => !d.is_archived)
      .filter((d) => activeCategory === 'all' || d.category_id === activeCategory)
      .filter((d) => {
        if (!debouncedSearch) return true;
        return d.name?.toLowerCase().includes(debouncedSearch.toLowerCase());
      });
  }, [dishes, activeCategory, debouncedSearch]);

  const handleAdd = (dish) => {
    if (!dish?.is_available) return;
    onAddDish?.(dish);
    setAddedId(dish.id);
    setTimeout(() => setAddedId(null), 600);
  };

  if (isLoading) return <Skeleton variant="dish-card" count={6} />;

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        <button
          type="button"
          onClick={() => setActiveCategory('all')}
          className={cn(
            'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap min-h-touch',
            activeCategory === 'all' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'
          )}
        >
          Tous
        </button>
        {(categories ?? []).map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap min-h-touch',
              activeCategory === cat.id ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700'
            )}
          >
            {cat.name ?? '—'}
          </button>
        ))}
      </div>

      <input
        type="search"
        placeholder="Rechercher un plat..."
        value={search}
        onChange={handleSearch}
        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30"
        aria-label="Rechercher un plat"
      />

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p>Aucun plat trouvé</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 overflow-y-auto flex-1">
          {filtered.map((dish) => (
            <button
              key={dish.id}
              type="button"
              disabled={!dish.is_available}
              onClick={() => handleAdd(dish)}
              className={cn(
                'relative bg-white rounded-xl border border-gray-100 overflow-hidden text-left',
                'hover:shadow-md transition-all active:scale-95 min-h-[150px]',
                !dish.is_available && 'opacity-60 cursor-not-allowed',
                addedId === dish.id && 'ring-2 ring-primary scale-95'
              )}
              aria-label={`Ajouter ${dish.name}`}
            >
              <img
                src={getDishImageUrl(dish)}
                alt=""
                loading="lazy"
                className="w-full h-24 object-cover bg-gray-100"
                onError={(e) => { e.target.src = '/icons/placeholder-dish.svg'; }}
              />
              <div className="p-2">
                <p className="font-medium text-sm truncate">{dish.name ?? 'Plat inconnu'}</p>
                <p className="text-primary font-semibold text-sm">{formatCurrency(dish.price)}</p>
              </div>
              {!dish.is_available && (
                <Badge variant="danger" className="absolute top-2 right-2">Rupture</Badge>
              )}
              {addedId === dish.id && (
                <span className="absolute inset-0 flex items-center justify-center bg-primary/20 text-primary text-2xl font-bold">
                  +1
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

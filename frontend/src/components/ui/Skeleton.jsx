import { cn } from '../../lib/utils';

const variants = {
  text: 'h-4 rounded',
  card: 'h-32 rounded-xl',
  'table-row': 'h-12 rounded',
  'dish-card': 'h-[150px] rounded-xl',
};

export default function Skeleton({ variant = 'text', className, count = 1 }) {
  const items = Array.from({ length: count }, (_, i) => i);

  if (variant === 'dish-card') {
    return (
      <div className={cn('grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3', className)}>
        {items.map((i) => (
          <div key={i} className={cn('animate-pulse bg-gray-200', variants['dish-card'])} />
        ))}
      </div>
    );
  }

  if (variant === 'table-row') {
    return (
      <div className={cn('space-y-2', className)}>
        {items.map((i) => (
          <div key={i} className={cn('animate-pulse bg-gray-200 w-full', variants['table-row'])} />
        ))}
      </div>
    );
  }

  return (
    <div className={cn('space-y-2', className)}>
      {items.map((i) => (
        <div key={i} className={cn('animate-pulse bg-gray-200 w-full', variants[variant] ?? variants.text)} />
      ))}
    </div>
  );
}

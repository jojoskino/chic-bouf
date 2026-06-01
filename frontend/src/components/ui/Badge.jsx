import { cn } from '../../lib/utils';

const variants = {
  success: 'bg-green-100 text-green-800',
  warning: 'bg-orange-100 text-orange-800',
  danger: 'bg-red-100 text-red-800',
  info: 'bg-blue-100 text-blue-800',
  neutral: 'bg-gray-100 text-gray-700',
};

export default function Badge({ children, variant = 'neutral', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variants[variant] ?? variants.neutral,
        className
      )}
    >
      {children ?? '—'}
    </span>
  );
}

export function StatusBadge({ status, statusMap }) {
  const config = statusMap?.[status] ?? { label: status ?? '—', color: 'neutral' };
  return <Badge variant={config.color}>{config.label}</Badge>;
}

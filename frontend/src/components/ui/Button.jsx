import { cn } from '../../lib/utils';

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-dark focus:ring-primary/50',
  secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-400/50',
  danger: 'bg-status-danger text-white hover:bg-red-600 focus:ring-red-400/50',
  ghost: 'bg-transparent text-gray-700 hover:bg-gray-100 focus:ring-gray-300/50',
  'icon-only': 'bg-transparent text-gray-700 hover:bg-gray-100 p-2',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm min-h-touch min-w-touch',
  md: 'px-4 py-2 text-base min-h-touch min-w-touch',
  lg: 'px-6 py-3 text-lg min-h-touch min-w-touch',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className,
  type = 'button',
  ...props
}) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium',
        'transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant] ?? variants.primary,
        variant !== 'icon-only' && (sizes[size] ?? sizes.md),
        className
      )}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  );
}

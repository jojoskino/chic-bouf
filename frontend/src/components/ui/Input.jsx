import { cn } from '../../lib/utils';

export default function Input({
  label,
  id,
  type = 'text',
  error,
  success,
  className,
  ...props
}) {
  const inputId = id || props.name || label?.toLowerCase()?.replace(/\s/g, '-');

  return (
    <div className={cn('relative', className)}>
      <input
        id={inputId}
        type={type}
        placeholder=" "
        className={cn(
          'peer w-full px-4 pt-6 pb-2 border rounded-lg bg-white',
          'focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary',
          'transition-colors',
          error && 'border-status-danger focus:ring-status-danger/30 focus:border-status-danger',
          success && 'border-status-success focus:ring-status-success/30 focus:border-status-success',
          !error && !success && 'border-gray-300'
        )}
        aria-invalid={!!error}
        aria-describedby={error ? `${inputId}-error` : undefined}
        {...props}
      />
      {label && (
        <label
          htmlFor={inputId}
          className={cn(
            'absolute left-4 top-4 text-gray-500 text-sm transition-all pointer-events-none',
            'peer-focus:top-1 peer-focus:text-xs peer-focus:text-primary',
            'peer-[:not(:placeholder-shown)]:top-1 peer-[:not(:placeholder-shown)]:text-xs'
          )}
        >
          {label}
        </label>
      )}
      {error && (
        <p id={`${inputId}-error`} className="mt-1 text-sm text-status-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

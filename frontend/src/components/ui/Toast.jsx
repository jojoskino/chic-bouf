import { cn } from '../../lib/utils';

const icons = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ',
};

const styles = {
  success: 'bg-green-50 border-green-200 text-green-800',
  error: 'bg-red-50 border-red-200 text-red-800',
  warning: 'bg-orange-50 border-orange-200 text-orange-800',
  info: 'bg-blue-50 border-blue-200 text-blue-800',
};

function ToastItem({ toast, onDismiss }) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 p-4 rounded-lg border shadow-lg animate-slide-up min-w-[280px] max-w-sm',
        styles[toast.type] ?? styles.info
      )}
      role="alert"
    >
      <span className="text-lg flex-shrink-0" aria-hidden="true">
        {icons[toast.type]}
      </span>
      <div className="flex-1">
        <p className="text-sm font-medium">{toast.message}</p>
        {toast.action && (
          <button
            type="button"
            onClick={toast.action.onClick}
            className="mt-1 text-sm underline font-semibold"
          >
            {toast.action.label}
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        className="text-gray-500 hover:text-gray-700 flex-shrink-0"
        aria-label="Fermer la notification"
      >
        ✕
      </button>
    </div>
  );
}

export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts?.length) return null;

  return (
    <div
      className="fixed z-[100] flex flex-col gap-2 bottom-4 right-4 sm:bottom-6 sm:right-6 max-sm:left-4 max-sm:right-4 max-sm:items-center"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

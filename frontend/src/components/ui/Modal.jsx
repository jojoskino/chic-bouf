import { useEffect, useRef, useCallback } from 'react';
import { cn } from '../../lib/utils';
import Button from './Button';

export default function Modal({
  open,
  onClose,
  title,
  children,
  critical = false,
  size = 'md',
  className,
}) {
  const overlayRef = useRef(null);
  const contentRef = useRef(null);
  const previousFocus = useRef(null);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape' && !critical) {
        onClose?.();
        return;
      }
      if (e.key === 'Tab' && contentRef.current) {
        const focusable = contentRef.current.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    },
    [critical, onClose]
  );

  useEffect(() => {
    if (open) {
      previousFocus.current = document.activeElement;
      document.body.style.overflow = 'hidden';
      document.addEventListener('keydown', handleKeyDown);
      setTimeout(() => {
        const first = contentRef.current?.querySelector(
          'button, [href], input, select, textarea'
        );
        first?.focus();
      }, 50);
    }
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
      previousFocus.current?.focus?.();
    };
  }, [open, handleKeyDown]);

  if (!open) return null;

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    full: 'max-w-full h-full m-0 rounded-none',
  };

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in"
      onClick={(e) => {
        if (e.target === overlayRef.current && !critical) onClose?.();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        ref={contentRef}
        className={cn(
          'bg-white rounded-xl shadow-xl w-full animate-scale-in',
          sizes[size] ?? sizes.md,
          className
        )}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h2 id="modal-title" className="text-lg font-display font-semibold text-gray-900">
            {title ?? ''}
          </h2>
          {!critical && (
            <Button variant="icon-only" onClick={onClose} aria-label="Fermer">
              ✕
            </Button>
          )}
        </div>
        <div className="p-4">{children}</div>
      </div>
    </div>
  );
}

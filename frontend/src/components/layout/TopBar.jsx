import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';
import { useSync } from '../../hooks/useSync';
import Button from '../ui/Button';

export default function TopBar() {
  const user = useAuthStore((s) => s.user);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const { isOnline, pendingCount } = useSync();

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Button
          variant="icon-only"
          className="lg:hidden"
          onClick={toggleSidebar}
          aria-label="Ouvrir le menu"
        >
          ☰
        </Button>
        <div>
          <p className="text-sm text-gray-500">Bonjour,</p>
          <p className="font-medium text-gray-900">{user?.name ?? '—'}</p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {!isOnline && (
          <span className="px-2 py-1 bg-status-danger text-white text-xs font-bold rounded animate-pulse">
            HORS LIGNE
          </span>
        )}
        {pendingCount > 0 && (
          <span className="px-2 py-1 bg-status-warning text-white text-xs font-bold rounded">
            {pendingCount} en attente
          </span>
        )}
        <span className="hidden sm:inline text-xs text-gray-400 capitalize">
          {user?.role ?? ''}
        </span>
      </div>
    </header>
  );
}

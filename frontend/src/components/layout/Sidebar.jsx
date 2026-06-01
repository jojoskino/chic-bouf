import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '../../lib/constants';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';
import { cn } from '../../lib/utils';

export default function Sidebar() {
  const user = useAuthStore((s) => s.user);
  const sidebarOpen = useUiStore((s) => s.sidebarOpen);
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen);

  const items = NAV_ITEMS.filter((item) => item.roles.includes(user?.role));

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-64 bg-sidebar text-white transform transition-transform duration-200',
          'lg:translate-x-0 lg:static lg:z-auto',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="p-4 border-b border-white/10">
          <h1 className="font-display font-bold text-xl text-primary">CHIC-BOUF</h1>
          <p className="text-xs text-gray-400 mt-1">{user?.name ?? 'Utilisateur'}</p>
        </div>
        <nav className="p-3 space-y-1" aria-label="Navigation principale">
          {items.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors min-h-touch',
                  isActive ? 'bg-primary text-white' : 'text-gray-300 hover:bg-white/10'
                )
              }
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}

export function BottomNav() {
  const user = useAuthStore((s) => s.user);
  const mobileItems = [
    { path: '/', label: 'Accueil', icon: '🏠' },
    { path: '/pos', label: 'Caisse', icon: '🛒', roles: ['boss', 'gerant', 'caissier', 'serveur'] },
    { path: '/tables', label: 'Tables', icon: '🪑' },
    { path: '/orders', label: 'Commandes', icon: '📋' },
    { path: '/settings', label: 'Profil', icon: '👤', roles: ['boss', 'gerant'] },
  ].filter((item) => !item.roles || item.roles.includes(user?.role));

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 sm:hidden"
      aria-label="Navigation mobile"
    >
      <div className="flex justify-around">
        {mobileItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center py-2 px-3 text-xs min-h-touch min-w-touch',
                isActive ? 'text-primary font-semibold' : 'text-gray-500'
              )
            }
          >
            <span className="text-lg" aria-hidden="true">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

import { useAuth } from '../hooks/useAuth';
import { useAuthStore } from '../store/authStore';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
export default function Settings() {
  const { logout } = useAuth();
  const user = useAuthStore((s) => s.user);

  return (
    <div className="space-y-6 max-w-lg">
      <h1 className="text-2xl font-display font-bold">Paramètres</h1>

      <Card>
        <h2 className="font-semibold mb-4">Profil</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-gray-500">Nom</dt>
            <dd>{user?.name ?? '—'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Email</dt>
            <dd>{user?.email ?? '—'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-500">Rôle</dt>
            <dd className="capitalize">{user?.role ?? '—'}</dd>
          </div>
        </dl>
      </Card>

      <Card>
        <h2 className="font-semibold mb-2">Application</h2>
        <p className="text-sm text-gray-500 mb-4">
          {import.meta.env.VITE_APP_NAME} v{import.meta.env.VITE_APP_VERSION}
        </p>
        <Button variant="danger" onClick={logout} className="w-full">
          Se déconnecter
        </Button>
      </Card>
    </div>
  );
}

export function Unauthorized() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">🚫</div>
        <h1 className="text-2xl font-display font-bold mb-2">Accès refusé</h1>
        <p className="text-gray-500 mb-6">Vous n'avez pas les permissions pour accéder à cette page.</p>
        <Button onClick={() => window.history.back()}>Retour</Button>
      </div>
    </div>
  );
}

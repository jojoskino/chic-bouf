import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { useUiStore } from '../store/uiStore';
import { DEMO_ACCOUNTS } from '../lib/mockData';
import { isMockMode } from '../lib/mockApi';

const schema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});

const ROLE_LABELS = {
  boss: 'Patron',
  gerant: 'Gérant',
  caissier: 'Caissier',
  serveur: 'Serveur',
  cuisinier: 'Cuisinier',
};

export default function Login() {
  const { login } = useAuth();
  const toast = useUiStore((s) => s.toast);
  const [loading, setLoading] = useState(false);
  const mockMode = isMockMode();

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: mockMode ? 'gerant@chic-bouf.tg' : '', password: mockMode ? 'demo' : '' },
  });

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      await login(values.email, values.password);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (account) => {
    setValue('email', account.email);
    setValue('password', account.password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg-light p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-primary">CHIC-BOUF</h1>
          <p className="text-gray-500 mt-2">Gestion de restaurant</p>
          {mockMode && (
            <span className="inline-block mt-2 px-3 py-1 bg-orange-100 text-orange-700 text-xs font-medium rounded-full">
              Mode démo — sans API
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl shadow-sm p-6 space-y-4">
          <Input
            label="Email"
            type="email"
            error={errors.email?.message}
            {...register('email')}
          />
          <Input
            label="Mot de passe"
            type="password"
            error={errors.password?.message}
            {...register('password')}
          />
          <Button type="submit" loading={loading} size="lg" className="w-full">
            Se connecter
          </Button>
        </form>

        {mockMode && (
          <div className="mt-4 bg-white rounded-xl shadow-sm p-4">
            <p className="text-xs text-gray-500 mb-3 font-medium uppercase tracking-wide">
              Comptes démo (mot de passe : demo)
            </p>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => fillDemo(account)}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-lg border border-gray-100 hover:border-primary/30 hover:bg-primary/5 text-left text-sm transition-colors min-h-touch"
                >
                  <span className="font-medium">{ROLE_LABELS[account.role] ?? account.role}</span>
                  <span className="text-gray-400 text-xs">{account.email}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

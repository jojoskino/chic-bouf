import { ROLE_PERMISSIONS } from '../lib/constants';
import { useAuthStore } from '../store/authStore';

const checkPermission = (role, action) => {
  if (!role) return false;
  const perms = ROLE_PERMISSIONS[role] ?? [];
  return perms.includes('*') || perms.includes(action);
};

export const usePermission = () => {
  const user = useAuthStore((s) => s.user);
  return {
    can: (action) => checkPermission(user?.role, action),
    is: (role) => user?.role === role,
    isOneOf: (roles) => roles?.includes(user?.role),
  };
};

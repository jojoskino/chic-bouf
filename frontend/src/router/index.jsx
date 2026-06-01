import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import ProtectedRoute from './ProtectedRoute';
import Skeleton from '../components/ui/Skeleton';

const Login = lazy(() => import('../pages/Login'));
const Dashboard = lazy(() => import('../pages/Dashboard'));
const POS = lazy(() => import('../pages/POS'));
const Kitchen = lazy(() => import('../pages/Kitchen'));
const Tables = lazy(() => import('../pages/Tables'));
const Menu = lazy(() => import('../pages/Menu'));
const Stock = lazy(() => import('../pages/Stock'));
const Orders = lazy(() => import('../pages/Orders'));
const Reports = lazy(() => import('../pages/Reports'));
const Settings = lazy(() => import('../pages/Settings'));
const Unauthorized = lazy(() => import('../pages/Settings').then((m) => ({ default: m.Unauthorized })));

const PageLoader = () => (
  <div className="p-8">
    <Skeleton variant="card" count={3} />
  </div>
);

const wrap = (element, allowedRoles) => (
  <ProtectedRoute allowedRoles={allowedRoles}>
    <Suspense fallback={<PageLoader />}>{element}</Suspense>
  </ProtectedRoute>
);

export const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <Suspense fallback={<PageLoader />}>
        <Login />
      </Suspense>
    ),
  },
  {
    path: '/',
    element: wrap(<AppLayout />, null),
    children: [
      { index: true, element: wrap(<Dashboard />, null) },
      { path: 'pos', element: wrap(<POS />, ['boss', 'gerant', 'caissier', 'serveur']) },
      { path: 'kitchen', element: wrap(<Kitchen />, ['boss', 'gerant', 'cuisinier']) },
      { path: 'tables', element: wrap(<Tables />, null) },
      { path: 'menu', element: wrap(<Menu />, null) },
      { path: 'stock', element: wrap(<Stock />, ['boss', 'gerant', 'cuisinier']) },
      { path: 'orders', element: wrap(<Orders />, null) },
      { path: 'reports', element: wrap(<Reports />, ['boss', 'gerant', 'caissier']) },
      { path: 'settings', element: wrap(<Settings />, ['boss', 'gerant']) },
      { path: 'unauthorized', element: wrap(<Unauthorized />, null) },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);

import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import AppLayout from '@/components/layout/AppLayout';
import ProtectedRoute from '@/core/auth/ProtectedRoute';
import { Spinner } from '@/components/ui/States';

const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage'));
const ConsumerListPage = lazy(() => import('@/features/consumers/pages/ConsumerListPage'));
const ConsumerDetailsPage = lazy(() => import('@/features/consumers/pages/ConsumerDetailsPage'));
const NetworkPage = lazy(() => import('@/features/network/pages/NetworkPage'));
const DtManagementPage = lazy(() => import('@/features/network/pages/DtManagementPage'));

const page = (Component) => (
  <Suspense fallback={<Spinner />}>
    <Component />
  </Suspense>
);

export const router = createBrowserRouter([
  { path: '/login', element: page(LoginPage) },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: 'dashboard', element: page(DashboardPage) },
          { path: 'consumers', element: page(ConsumerListPage) },
          { path: 'consumers/search', element: page(ConsumerDetailsPage) },
          { path: 'consumers/search/:consumerNumber', element: page(ConsumerDetailsPage) },
          { path: 'network', element: page(NetworkPage) },
          { path: 'network/dt', element: page(DtManagementPage) },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
]);

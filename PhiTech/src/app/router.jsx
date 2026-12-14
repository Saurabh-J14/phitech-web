import { lazy, Suspense, useEffect } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import AppLayout from '@/components/layout/AppLayout';
import ProtectedRoute from '@/core/auth/ProtectedRoute';
import { PageSkeleton } from '@/components/ui/States';
import { RouteErrorScreen, clearChunkReloadFlag } from '@/components/ui/ErrorScreen';

const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage'));
const ConsumerListPage = lazy(() => import('@/features/consumers/pages/ConsumerListPage'));
const ConsumerDetailsPage = lazy(() => import('@/features/consumers/pages/ConsumerDetailsPage'));
const NetworkPage = lazy(() => import('@/features/network/pages/NetworkPage'));
const DtManagementPage = lazy(() => import('@/features/network/pages/DtManagementPage'));

// Runs once a lazy page has loaded, so a stale-build reload can happen again after a later deploy.
function PageLoaded() {
  useEffect(clearChunkReloadFlag, []);
  return null;
}

const page = (Component) => (
  <Suspense fallback={<PageSkeleton />}>
    <Component />
    <PageLoaded />
  </Suspense>
);

export const router = createBrowserRouter([
  { path: '/login', element: page(LoginPage), errorElement: <RouteErrorScreen fullPage /> },
  {
    element: <ProtectedRoute />,
    errorElement: <RouteErrorScreen fullPage />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            // Page crashes show inside the layout, so the menu stays usable.
            errorElement: <RouteErrorScreen />,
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
    ],
  },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
]);

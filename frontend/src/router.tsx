import React, { Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { LoadingSpinner } from './components/common';

// Lazy-loaded pages
const LoginPage = React.lazy(() => import('./pages/LoginPage'));
const SignupPage = React.lazy(() => import('./pages/SignupPage'));
const DashboardPage = React.lazy(() => import('./pages/DashboardPage'));
const ExercisesPage = React.lazy(() => import('./pages/ExercisesPage'));
const PlansPage = React.lazy(() => import('./pages/PlansPage'));
const PlanBuilderPage = React.lazy(() => import('./pages/PlanBuilderPage'));
const SessionPage = React.lazy(() => import('./pages/SessionPage'));
const NutritionPage = React.lazy(() => import('./pages/NutritionPage'));
const BodyMetricsPage = React.lazy(() => import('./pages/BodyMetricsPage'));
const GoalsPage = React.lazy(() => import('./pages/GoalsPage'));
const ProgressPage = React.lazy(() => import('./pages/ProgressPage'));
const CoachPage = React.lazy(() => import('./pages/CoachPage'));
const ClientLinkPage = React.lazy(() => import('./pages/ClientLinkPage'));

const SuspenseWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Suspense fallback={<div className="flex h-screen items-center justify-center"><LoadingSpinner size="lg" /></div>}>
    {children}
  </Suspense>
);

const router = createBrowserRouter([
  {
    path: '/login',
    element: <SuspenseWrapper><LoginPage /></SuspenseWrapper>,
  },
  {
    path: '/signup',
    element: <SuspenseWrapper><SignupPage /></SuspenseWrapper>,
  },
  {
    path: '/',
    element: <SuspenseWrapper><DashboardPage /></SuspenseWrapper>,
  },
  {
    path: '/exercises',
    element: <SuspenseWrapper><ExercisesPage /></SuspenseWrapper>,
  },
  {
    path: '/plans',
    element: <SuspenseWrapper><PlansPage /></SuspenseWrapper>,
  },
  {
    path: '/plans/new',
    element: <SuspenseWrapper><PlanBuilderPage /></SuspenseWrapper>,
  },
  {
    path: '/session',
    element: <SuspenseWrapper><SessionPage /></SuspenseWrapper>,
  },
  {
    path: '/nutrition',
    element: <SuspenseWrapper><NutritionPage /></SuspenseWrapper>,
  },
  {
    path: '/body-metrics',
    element: <SuspenseWrapper><BodyMetricsPage /></SuspenseWrapper>,
  },
  {
    path: '/goals',
    element: <SuspenseWrapper><GoalsPage /></SuspenseWrapper>,
  },
  {
    path: '/progress',
    element: <SuspenseWrapper><ProgressPage /></SuspenseWrapper>,
  },
  {
    path: '/coach',
    element: <SuspenseWrapper><CoachPage /></SuspenseWrapper>,
  },
  {
    path: '/coach/links',
    element: <SuspenseWrapper><ClientLinkPage /></SuspenseWrapper>,
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

export default router;

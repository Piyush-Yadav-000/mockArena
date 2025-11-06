import { Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import Layout from '@/components/Layout/Layout';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { useAuthStore } from '@/store/authStore';

// Lazy load all pages for performance
const HomePage = lazy(() => import('@/pages/HomePage'));
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const ProblemsPage = lazy(() => import('@/pages/problems/ProblemsPage'));
const ProblemDetailPage = lazy(() => import('@/pages/problems/ProblemDetailPage'));
const ContestsPage = lazy(() => import('@/pages/contests/ContestsPage'));
const ContestDetailPage = lazy(() => import('@/pages/contests/ContestDetailPage'));
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage'));
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const SubmissionsPage = lazy(() => import('@/pages/submissions/SubmissionsPage'));
const LeaderboardPage = lazy(() => import('@/pages/LeaderboardPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

// Route Guards
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <>{children}</> : <Navigate to="/auth/login" replace />;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <>{children}</>;
};

const LoadingFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <LoadingSpinner size="lg" />
  </div>
);

const Router = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Routes>
        <Route path="/" element={<Layout />}>
          {/* Public Routes */}
          <Route index element={<HomePage />} />
          <Route path="problems" element={<ProblemsPage />} />
          <Route path="problems/:id" element={<ProblemDetailPage />} />
          <Route path="contests" element={<ContestsPage />} />
          <Route path="contests/:id" element={<ContestDetailPage />} />
          <Route path="leaderboard" element={<LeaderboardPage />} />
          
          {/* Auth Routes */}
          <Route path="auth/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="auth/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
          
          {/* Protected Routes */}
          <Route path="dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="profile/:username" element={<ProfilePage />} />
          <Route path="submissions" element={<ProtectedRoute><SubmissionsPage /></ProtectedRoute>} />
          
          {/* 404 Route */}
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
};

export default Router;

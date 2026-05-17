import { createBrowserRouter, RouterProvider, createRoutesFromElements, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ErrorBoundary from './components/common/ErrorBoundary';
import { Spinner } from './components/common/UI';

// ── Pages ────────────────────────────────────────────────────────────────────
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import Profile from './pages/Profile';

// Employee
import EmployeeDashboard from './pages/employee/Dashboard';
import Goals from './pages/employee/Goals';
import CheckIns from './pages/employee/CheckIns';

// Manager
import ManagerDashboard from './pages/manager/Dashboard';
import Approvals from './pages/manager/Approvals';
import TeamCheckins from './pages/manager/TeamCheckins';
import SharedGoals from './pages/manager/SharedGoals';

// Admin
import AdminDashboard from './pages/admin/Dashboard';
import Users from './pages/admin/Users';
import Cycles from './pages/admin/Cycles';
import Escalations from './pages/admin/Escalations';
import AuditLogs from './pages/admin/Audit';
import Reports from './pages/admin/Reports';

// ── Auth Guards ───────────────────────────────────────────────────────────────
const RequireAuth = () => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-950">
        <Spinner size="lg" />
      </div>
    );
  }
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};

const RequireRole = ({ roles }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-950">
        <Spinner size="lg" />
      </div>
    );
  }
  return roles.includes(user?.role) ? <Outlet /> : <Navigate to="/dashboard" replace />;
};

// ── Smart Dashboard — redirects based on role ─────────────────────────────────
const SmartDashboard = () => {
  const { user } = useAuth();
  if (user?.role === 'ADMIN') return <AdminDashboard />;
  if (user?.role === 'MANAGER') return <ManagerDashboard />;
  return <EmployeeDashboard />;
};

// ── Router configuration ─────────────────────────────────────────────────────
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route>
      {/* Public */}
      <Route path="/login" element={<Login />} />

      {/* Protected */}
      <Route element={<RequireAuth />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<SmartDashboard />} />
        <Route path="/profile" element={<Profile />} />

        {/* Employee + above */}
        <Route element={<RequireRole roles={['EMPLOYEE', 'MANAGER', 'ADMIN']} />}>
          <Route path="/goals" element={<Goals />} />
          <Route path="/checkins" element={<CheckIns />} />
        </Route>

        {/* Manager + above */}
        <Route element={<RequireRole roles={['MANAGER', 'ADMIN']} />}>
          <Route path="/approvals" element={<Approvals />} />
          <Route path="/team-checkins" element={<TeamCheckins />} />
          <Route path="/shared-goals" element={<SharedGoals />} />
          <Route path="/reports" element={<Reports />} />
        </Route>

        {/* Admin only */}
        <Route element={<RequireRole roles={['ADMIN']} />}>
          <Route path="/admin/users" element={<Users />} />
          <Route path="/admin/cycles" element={<Cycles />} />
          <Route path="/admin/escalations" element={<Escalations />} />
          <Route path="/admin/audit" element={<AuditLogs />} />
        </Route>
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Route>,
  ),
  {
    future: {
      v7_relativeSplatPath: true,
    },
  },
);

// ── App Root ──────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ErrorBoundary>
  );
}

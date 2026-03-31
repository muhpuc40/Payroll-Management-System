import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Layouts
import AdminLayout    from './layouts/AdminLayout';
import EmployeeLayout from './layouts/EmployeeLayout';

// Public
import LoginPage from './pages/LoginPage';

// Admin pages
import AdminDashboard   from './pages/admin/AdminDashboard';
import EmployeesPage    from './pages/admin/EmployeesPage';
import DepartmentsPage  from './pages/admin/DepartmentsPage';
import { AllowancesPage, BonusesPage, DeductionsPage } from './pages/admin/AllowanceBonusDeductionPages';
import AttendancePage   from './pages/admin/AttendancePage';
import SalaryRulesPage  from './pages/admin/SalaryRulesPage';
import PayslipsPage     from './pages/admin/PayslipsPage';

// Employee pages
import EmployeeDashboard  from './pages/employee/EmployeeDashboard';
import MyPayslipsPage     from './pages/employee/MyPayslipsPage';
import PayslipDetailPage  from './pages/employee/PayslipDetailPage';
import MyAttendancePage   from './pages/employee/MyAttendancePage';
import ChangePasswordPage from './pages/employee/ChangePasswordPage';

// ── Guard components ──────────────────────────────────────────────────────────

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen text-slate-400">Loading…</div>;
  if (!user)   return <Navigate to="/login" replace />;
  return children;
}

function RequireAdmin({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user)          return <Navigate to="/login" replace />;
  if (user.role !== 'Admin') return <Navigate to="/employee" replace />;
  return children;
}

function RequireEmployee({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user)              return <Navigate to="/login" replace />;
  if (user.role !== 'Employee') return <Navigate to="/admin" replace />;
  return children;
}

// Root redirect based on role
function RootRedirect() {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen text-slate-400">Loading…</div>;
  if (!user)           return <Navigate to="/login" replace />;
  if (user.role === 'Admin') return <Navigate to="/admin" replace />;
  return <Navigate to="/employee" replace />;
}

// ── App ───────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Root */}
          <Route path="/" element={<RootRedirect />} />

          {/* Login */}
          <Route path="/login" element={<LoginGate />} />

          {/* ── Admin ─────────────────────────────────────────────────────── */}
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminLayout />
              </RequireAdmin>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="employees"    element={<EmployeesPage />} />
            <Route path="departments"  element={<DepartmentsPage />} />
            <Route path="allowances"   element={<AllowancesPage />} />
            <Route path="bonuses"      element={<BonusesPage />} />
            <Route path="deductions"   element={<DeductionsPage />} />
            <Route path="attendance"   element={<AttendancePage />} />
            <Route path="salary-rules" element={<SalaryRulesPage />} />
            <Route path="payslips"     element={<PayslipsPage />} />
          </Route>

          {/* ── Employee ──────────────────────────────────────────────────── */}
          <Route
            path="/employee"
            element={
              <RequireEmployee>
                <EmployeeLayout />
              </RequireEmployee>
            }
          >
            <Route index element={<EmployeeDashboard />} />
            <Route path="payslips"          element={<MyPayslipsPage />} />
            <Route path="payslips/:id"      element={<PayslipDetailPage />} />
            <Route path="attendance"        element={<MyAttendancePage />} />
            <Route path="change-password"   element={<ChangePasswordPage />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

// Redirect away from /login if already authenticated
function LoginGate() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={user.role === 'Admin' ? '/admin' : '/employee'} replace />;
  return <LoginPage />;
}

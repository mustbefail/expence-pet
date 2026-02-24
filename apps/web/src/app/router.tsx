import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from '@/app/protected-route.tsx';
import DashboardPage from '@/pages/dashboard/ui/dashboard-page.tsx';
import ExpensesPage from '@/pages/expenses/ui/expenses-page.tsx';
import LoginPage from '@/pages/login/ui/login-page.tsx';
import RegisterPage from '@/pages/register/ui/register-page.tsx';
import SettingsPage from '@/pages/settings/ui/settings-page.tsx';
import { ROUTES } from '@/shared/config/routes.ts';
import AuthLayout from '@/shared/layouts/auth-layout.tsx';
import MainLayout from '@/shared/layouts/main-layout.tsx';

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path={ROUTES.LOGIN} element={<LoginPage />} />
        <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
          <Route path={ROUTES.SETTINGS} element={<SettingsPage />} />
          <Route path={ROUTES.EXPENSES} element={<ExpensesPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

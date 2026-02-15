import { Route, Routes } from 'react-router-dom';

function DashboardPage() {
  return <h1>Dashboard</h1>;
}

function LoginPage() {
  return <h1>Login</h1>;
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/login" element={<LoginPage />} />
    </Routes>
  );
}

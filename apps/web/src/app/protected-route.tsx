import { Outlet } from 'react-router-dom';

export default function ProtectedRoute() {
  // TODO: Implement protected route logic
  /*
   2. CRITICAL — ProtectedRoute не перевіряє авторизацію

 Файли: apps/web/src/app/protected-route.tsx, apps/web/src/shared/api/http-client.ts

 - Експортувати getToken() з http-client.ts (read-only доступ до _token)
 - В ProtectedRoute: перевірити getToken(), якщо null — спробувати refresh, якщо і refresh failed — <Navigate to={ROUTES.LOGIN} />
 - Імпортувати ROUTES з @/shared/config/routes.ts
   */
  return <Outlet />;
}

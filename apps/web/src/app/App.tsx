import { AppRouter } from '@/app/router.tsx';
import { Providers } from './providers';

export function App() {
  return (
    <Providers>
      <AppRouter />
    </Providers>
  );
}

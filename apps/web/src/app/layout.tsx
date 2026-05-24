import type { Metadata } from 'next';
import { ThemeProvider } from 'next-themes';
import { Providers } from './providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'Expense Pet',
  description: 'Personal expense tracking with a virtual pet companion',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="data-theme"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <Providers>{children}</Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}

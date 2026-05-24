'use client';

import { useEffect } from 'react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="uk">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          fontFamily: 'ui-sans-serif, system-ui, sans-serif',
          background: '#FAFAF7',
          color: '#0E0E11',
          textAlign: 'center',
          padding: '24px',
        }}
      >
        <p style={{ fontSize: '18px', fontWeight: 600, margin: 0 }}>Критична помилка застосунку</p>
        <p style={{ fontSize: '14px', color: '#5A5A66', margin: 0, maxWidth: '360px' }}>
          {error.message || 'Будь ласка, оновіть сторінку або спробуйте пізніше.'}
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            height: '40px',
            padding: '0 16px',
            borderRadius: '12px',
            border: 'none',
            background: '#6B5BFF',
            color: 'white',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Оновити
        </button>
      </body>
    </html>
  );
}

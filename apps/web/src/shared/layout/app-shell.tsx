'use client';

import { useUiStore } from '@/shared/store/ui-store';
import { AiPanelSlot } from './ai-panel-slot';
import { Sidebar } from './sidebar';

interface AppShellProps {
  children: React.ReactNode;
  userName?: string;
  userEmail?: string;
}

export function AppShell({ children, userName, userEmail }: AppShellProps) {
  const aiPanelVisible = useUiStore((s) => s.aiPanelVisible);

  return (
    <div
      className="grid min-h-screen"
      style={{
        gridTemplateColumns: aiPanelVisible
          ? '240px minmax(0, 1fr) 360px'
          : '240px minmax(0, 1fr) 0px',
        transition: 'grid-template-columns 280ms cubic-bezier(0.4, 0, 0.2, 1)',
      }}
    >
      <Sidebar userName={userName} userEmail={userEmail} />

      <main className="mx-auto w-full max-w-[920px] px-9 py-7 pb-20">{children}</main>

      <div
        className="overflow-hidden"
        style={{
          transition: 'opacity 200ms',
          opacity: aiPanelVisible ? 1 : 0,
        }}
      >
        {aiPanelVisible && <AiPanelSlot />}
      </div>
    </div>
  );
}

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type UiState = {
  sidebarCollapsed: boolean;
  aiPanelVisible: boolean;
  setSidebarCollapsed: (v: boolean) => void;
  setAiPanelVisible: (v: boolean) => void;
};

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      aiPanelVisible: true,
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setAiPanelVisible: (aiPanelVisible) => set({ aiPanelVisible }),
    }),
    { name: 'expense-pet-ui' },
  ),
);

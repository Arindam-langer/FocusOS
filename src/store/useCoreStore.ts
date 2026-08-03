import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CoreState {
  isSidebarCollapsed: boolean;
  isRightPanelOpen: boolean;
  activeTheme: string;
  toggleSidebar: () => void;
  toggleRightPanel: () => void;
  setTheme: (theme: string) => void;
}

export const useCoreStore = create<CoreState>()(
  persist(
    (set) => ({
      isSidebarCollapsed: false,
      isRightPanelOpen: true,
      activeTheme: 'dark-minimal',
      toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
      toggleRightPanel: () => set((state) => ({ isRightPanelOpen: !state.isRightPanelOpen })),
      setTheme: (theme: string) => set({ activeTheme: theme }),
    }),
    {
      name: 'focusos-core-storage',
    }
  )
);

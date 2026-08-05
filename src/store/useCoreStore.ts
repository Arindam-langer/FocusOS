import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CoreState {
  isSidebarCollapsed: boolean;
  isRightPanelOpen: boolean;
  isZenMode: boolean;
  activeTheme: string;
  toggleSidebar: () => void;
  toggleRightPanel: () => void;
  toggleZenMode: () => void;
  setZenMode: (isZen: boolean) => void;
  setTheme: (theme: string) => void;
}

export const useCoreStore = create<CoreState>()(
  persist(
    (set) => ({
      isSidebarCollapsed: false,
      isRightPanelOpen: true,
      isZenMode: false,
      activeTheme: 'dark-minimal',
      toggleSidebar: () => set((state) => ({ isSidebarCollapsed: !state.isSidebarCollapsed })),
      toggleRightPanel: () => set((state) => ({ isRightPanelOpen: !state.isRightPanelOpen })),
      toggleZenMode: () => set((state) => ({ isZenMode: !state.isZenMode })),
      setZenMode: (isZenMode: boolean) => set({ isZenMode }),
      setTheme: (theme: string) => set({ activeTheme: theme }),
    }),
    {
      name: 'focusos-core-storage',
      partialize: (state) => ({
        activeTheme: state.activeTheme,
        isZenMode: state.isZenMode,
      }),
    }
  )
);

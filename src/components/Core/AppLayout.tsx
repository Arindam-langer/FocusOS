'use client';

import React, { useEffect } from 'react';
import { Sidebar } from '@/components/Core/Sidebar';
import { RightPanel } from '@/components/Core/RightPanel';
import { TimerController } from '@/components/Core/TimerController';
import { useCoreStore } from '@/store/useCoreStore';
import { useTaskStore } from '@/store/useTaskStore';
import { useSession } from 'next-auth/react';
import { Maximize2, Minimize2 } from 'lucide-react';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { isZenMode, setZenMode } = useCoreStore();
  const { status } = useSession();
  const { fetchTasks } = useTaskStore();

  useEffect(() => {
    if (status === 'authenticated') {
      fetchTasks();
    }
  }, [status, fetchTasks]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setZenMode(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [setZenMode]);

  const handleToggleZen = async () => {
    if (!isZenMode) {
      try {
        if (document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
      } catch {
        // Fallback if browser blocks fullscreen
      }
      setZenMode(true);
    } else {
      try {
        if (document.fullscreenElement && document.exitFullscreen) {
          await document.exitFullscreen();
        }
      } catch {
        // Fallback
      }
      setZenMode(false);
    }
  };

  return (
    <div className="h-full w-full flex overflow-hidden bg-[#050507] relative">
      <TimerController />
      {!isZenMode && <Sidebar />}

      <main className="flex-1 flex flex-col h-full overflow-y-auto relative">
        {/* Floating Zen Mode Toggle Button */}
        <button
          onClick={handleToggleZen}
          className="absolute bottom-6 right-6 z-50 p-3 bg-zinc-900/90 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 border border-zinc-700/50 rounded-full shadow-xl transition-all cursor-pointer hover:scale-105"
          title={isZenMode ? 'Exit Zen Fullscreen (Esc)' : 'Enter Zen Fullscreen'}
        >
          {isZenMode ? (
            <Minimize2 className="w-5 h-5 text-emerald-400" />
          ) : (
            <Maximize2 className="w-5 h-5" />
          )}
        </button>

        {children}
      </main>

      {!isZenMode && <RightPanel />}
    </div>
  );
}
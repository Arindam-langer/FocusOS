'use client';

import React, { useEffect } from 'react';
import { Sidebar } from '@/components/Core/Sidebar';
import { RightPanel } from '@/components/Core/RightPanel';
import { TimerController } from '@/components/Core/TimerController';
import { useCoreStore } from '@/store/useCoreStore';
import { useTaskStore } from '@/store/useTaskStore';
import { useSession } from 'next-auth/react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { smoothSpring, snappySpring } from '@/lib/motion';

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

      <AnimatePresence initial={false}>
        {!isZenMode && <Sidebar key="sidebar" />}
      </AnimatePresence>

      <motion.main
        layout
        transition={smoothSpring}
        className="flex-1 flex flex-col h-full overflow-y-auto relative"
      >
        {/* Floating Zen Mode Toggle Button */}
        <motion.button
          onClick={handleToggleZen}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          transition={snappySpring}
          className="absolute bottom-6 right-6 z-50 p-3 bg-zinc-900/90 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 border border-zinc-700/50 rounded-full shadow-xl cursor-pointer"
          title={isZenMode ? 'Exit Zen Fullscreen (Esc)' : 'Enter Zen Fullscreen'}
        >
          <AnimatePresence mode="wait" initial={false}>
            {isZenMode ? (
              <motion.span
                key="minimize"
                initial={{ opacity: 0, rotate: -45 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: 45 }}
                transition={snappySpring}
                className="flex items-center justify-center"
              >
                <Minimize2 className="w-5 h-5 text-emerald-400" />
              </motion.span>
            ) : (
              <motion.span
                key="maximize"
                initial={{ opacity: 0, rotate: 45 }}
                animate={{ opacity: 1, rotate: 0 }}
                exit={{ opacity: 0, rotate: -45 }}
                transition={snappySpring}
                className="flex items-center justify-center"
              >
                <Maximize2 className="w-5 h-5" />
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {children}
      </motion.main>

      <AnimatePresence initial={false}>
        {!isZenMode && <RightPanel key="right-panel" />}
      </AnimatePresence>
    </div>
  );
}
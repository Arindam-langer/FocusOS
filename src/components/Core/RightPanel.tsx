'use client';

import React from 'react';
import { Bell, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { PomodoroWidget } from '@/components/Core/PomodoroWidget';
import { AmbientWidget } from '@/components/Core/AmbientWidget';
import { useCoreStore } from '@/store/useCoreStore';
import { motion, AnimatePresence } from 'framer-motion';
import { smoothSpring, snappySpring, fastExit } from '@/lib/motion';

export function RightPanel() {
  const { isRightPanelOpen, toggleRightPanel } = useCoreStore();

  return (
    <motion.aside
      layout
      initial={{ x: 72, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 72, opacity: 0, transition: fastExit }}
      transition={smoothSpring}
      style={{ width: isRightPanelOpen ? 288 : 40 }}
      className={`border-l border-[#27272a] bg-[#050507] h-full shrink-0 z-40 fixed right-0 xl:relative flex flex-col overflow-hidden ${
        isRightPanelOpen ? 'shadow-2xl xl:shadow-none' : ''
      }`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        {!isRightPanelOpen ? (
          <motion.div
            key="collapsed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: snappySpring }}
            exit={{ opacity: 0, transition: fastExit }}
            className="flex flex-col items-center py-4 px-2 w-full h-full"
          >
            <button
              onClick={toggleRightPanel}
              className="text-zinc-500 hover:text-zinc-200 p-1.5 rounded-md hover:bg-zinc-800/50 transition-colors cursor-pointer"
              title="Open Utility Panel"
            >
              <PanelRightOpen className="w-4 h-4" />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="expanded"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0, transition: smoothSpring }}
            exit={{ opacity: 0, x: 12, transition: fastExit }}
            className="w-72 py-6 px-4 space-y-6 h-full overflow-y-auto shrink-0"
          >
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs font-mono tracking-wider uppercase">Utilities</span>
              <div className="flex items-center space-x-1">
                <button className="hover:text-zinc-100 transition-colors cursor-pointer p-1">
                  <Bell className="w-4 h-4" />
                </button>
                <button
                  onClick={toggleRightPanel}
                  className="hover:text-zinc-100 transition-colors cursor-pointer p-1 text-zinc-500 hover:text-zinc-200"
                  title="Collapse Utility Panel"
                >
                  <PanelRightClose className="w-4 h-4" />
                </button>
              </div>
            </div>

            <PomodoroWidget />
            <AmbientWidget />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  );
}

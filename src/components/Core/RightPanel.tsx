'use client';

import React from 'react';
import { Bell, Music2, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { PomodoroWidget } from '@/components/Core/PomodoroWidget';
import { AmbientWidget } from '@/components/Core/AmbientWidget';
import { useCoreStore } from '@/store/useCoreStore';

export function RightPanel() {
  const { isRightPanelOpen, toggleRightPanel } = useCoreStore();

  if (!isRightPanelOpen) {
    return (
      <div className="hidden xl:flex flex-col items-center py-4 px-2 border-l border-[#27272a] bg-[#050507]">
        <button
          onClick={toggleRightPanel}
          className="text-zinc-500 hover:text-zinc-200 p-1.5 rounded-md hover:bg-zinc-800/50 transition-colors cursor-pointer"
          title="Open Utility Panel"
        >
          <PanelRightOpen className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <aside className="w-72 border-l border-[#27272a] bg-[#050507] hidden xl:flex flex-col h-full py-6 px-4 space-y-6 overflow-y-auto transition-all duration-300">
      {/* Top Header & Collapse Toggle */}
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

      {/* Live Pomodoro Widget */}
      <PomodoroWidget />

      {/* Live Ambient Mix Widget */}
      <AmbientWidget />
    </aside>
  );
}

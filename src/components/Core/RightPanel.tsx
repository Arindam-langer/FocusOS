'use client';

import React from 'react';
import { Bell, Music2, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { PomodoroWidget } from '@/components/Core/PomodoroWidget';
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

      {/* Mini Player Widget */}
      <div className="bg-[#0f0f12] border border-[#27272a] rounded-xl p-4 space-y-4 hover:border-zinc-700 transition-colors group">
        <div className="flex items-center justify-between text-zinc-100">
          <div className="flex items-center space-x-2">
            <Music2 className="w-4 h-4 text-indigo-400" />
            <span className="text-sm font-medium">Ambient Mix</span>
          </div>
          <span className="text-xs text-zinc-500 font-mono">AUDIO</span>
        </div>
        <div className="space-y-4 mt-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400">Rainfall</span>
            <div className="w-24 h-1 bg-zinc-800 rounded-full overflow-hidden cursor-pointer relative">
              <div className="w-2/3 h-full bg-indigo-500/80 rounded-full transition-all"></div>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400">Deep Space</span>
            <div className="w-24 h-1 bg-zinc-800 rounded-full overflow-hidden cursor-pointer relative">
              <div className="w-1/3 h-full bg-indigo-500/80 rounded-full transition-all"></div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

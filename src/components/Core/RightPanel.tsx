import React from 'react';
import { Timer, Music2, Bell } from 'lucide-react';

export function RightPanel() {
  return (
    <aside className="w-72 border-l border-[#27272a] bg-[#050507] hidden xl:flex flex-col h-full py-6 px-4 space-y-8 overflow-y-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between text-zinc-400">
        <span className="text-xs font-mono tracking-wider uppercase">Utilities</span>
        <button className="hover:text-zinc-100 transition-colors">
          <Bell className="w-4 h-4" />
        </button>
      </div>

      {/* Mini Pomodoro Widget */}
      <div className="bg-[#0f0f12] border border-[#27272a] rounded-lg p-4 space-y-4 hover:border-zinc-700 transition-colors group">
        <div className="flex items-center justify-between text-zinc-100">
          <div className="flex items-center space-x-2">
            <Timer className="w-4 h-4 text-emerald-500" />
            <span className="text-sm font-medium">Focus Session</span>
          </div>
          <span className="text-xs text-zinc-500 font-mono">POMODORO</span>
        </div>
        <div className="flex justify-center py-2">
          <span className="text-4xl font-light tabular-nums tracking-tight text-zinc-100">25:00</span>
        </div>
        <div className="flex gap-2">
          <button className="flex-1 bg-zinc-100 text-zinc-900 text-sm font-medium py-1.5 rounded-md hover:bg-white transition-colors cursor-pointer">
            Start
          </button>
          <button className="flex-1 bg-zinc-800 text-zinc-100 text-sm font-medium py-1.5 rounded-md hover:bg-zinc-700 transition-colors cursor-pointer border border-[#27272a]">
            Reset
          </button>
        </div>
      </div>

      {/* Mini Player Widget */}
      <div className="bg-[#0f0f12] border border-[#27272a] rounded-lg p-4 space-y-4 hover:border-zinc-700 transition-colors group">
        <div className="flex items-center justify-between text-zinc-100">
          <div className="flex items-center space-x-2">
            <Music2 className="w-4 h-4 text-indigo-500" />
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

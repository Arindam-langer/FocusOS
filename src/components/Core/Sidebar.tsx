import React from 'react';
import Link from 'next/link';
import { LayoutDashboard, SquareKanban, CheckSquare, Timer, Music, FileText, Settings } from 'lucide-react';

const NAV_ITEMS = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Boards', href: '/boards', icon: SquareKanban },
  { name: 'Tasks', href: '/tasks', icon: CheckSquare },
  { name: 'Timer', href: '/timer', icon: Timer },
  { name: 'Music', href: '/music', icon: Music },
  { name: 'Notes', href: '/notes', icon: FileText },
];

export function Sidebar() {
  return (
    <aside className="w-16 lg:w-64 border-r border-[#27272a] bg-[#050507] flex flex-col justify-between h-full py-4 transition-all duration-300">
      <div className="flex flex-col items-center lg:items-stretch lg:px-4 space-y-8">
        <div className="flex items-center justify-center lg:justify-start w-full px-2">
          <div className="w-8 h-8 rounded bg-zinc-100 flex items-center justify-center text-zinc-900 font-bold text-xl shrink-0">
            F
          </div>
          <span className="hidden lg:block ml-3 font-semibold text-zinc-100 tracking-wide">FocusOS</span>
        </div>
        
        <nav className="flex flex-col space-y-1 w-full px-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className="flex items-center justify-center lg:justify-start p-2 rounded-md hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-100 transition-colors group"
                title={item.name}
              >
                <Icon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span className="hidden lg:block ml-3 text-sm font-medium">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col items-center lg:items-stretch lg:px-4 w-full px-2">
        <button className="flex items-center justify-center lg:justify-start p-2 rounded-md hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-100 transition-colors group w-full" title="Settings">
          <Settings className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
          <span className="hidden lg:block ml-3 text-sm font-medium">Settings</span>
        </button>
      </div>
    </aside>
  );
}

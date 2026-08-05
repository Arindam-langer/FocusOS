'use client';

import React from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  SquareKanban,
  CheckSquare,
  Timer,
  Music,
  FileText,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import { useCoreStore } from '@/store/useCoreStore';

const NAV_ITEMS = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Boards', href: '/boards', icon: SquareKanban },
  { name: 'Tasks', href: '/tasks', icon: CheckSquare },
  { name: 'Timer', href: '/timer', icon: Timer },
  { name: 'Music', href: '/music', icon: Music },
  { name: 'Notes', href: '/notes', icon: FileText },
];

export function Sidebar() {
  const { isSidebarCollapsed, toggleSidebar } = useCoreStore();

  return (
    <aside
      className={`border-r border-[#27272a] bg-[#050507] flex flex-col justify-between h-full py-4 transition-all duration-300 ${
        isSidebarCollapsed ? 'w-16' : 'w-16 lg:w-64'
      }`}
    >
      <div className="flex flex-col items-center space-y-6 w-full">
        {/* Header & Collapse Toggle */}
        <div
          className={`flex items-center w-full px-3 ${
            isSidebarCollapsed ? 'flex-col space-y-3 justify-center' : 'justify-between'
          }`}
        >
          <div className="flex items-center">
            <div className="w-8 h-8 rounded bg-zinc-100 flex items-center justify-center text-zinc-900 font-bold text-xl shrink-0">
              F
            </div>
            {!isSidebarCollapsed && (
              <span className="hidden lg:block ml-3 font-semibold text-zinc-100 tracking-wide">
                FocusOS
              </span>
            )}
          </div>

          <button
            onClick={toggleSidebar}
            className="flex items-center justify-center text-zinc-500 hover:text-zinc-200 p-1.5 rounded-md hover:bg-zinc-800/50 transition-colors cursor-pointer shrink-0"
            title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4 hidden lg:block" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col space-y-1 w-full px-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center p-2 rounded-md hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-100 transition-colors group ${
                  isSidebarCollapsed ? 'justify-center' : 'justify-center lg:justify-start'
                }`}
                title={item.name}
              >
                <Icon className="w-5 h-5 group-hover:scale-110 transition-transform shrink-0" />
                {!isSidebarCollapsed && (
                  <span className="hidden lg:block ml-3 text-sm font-medium">
                    {item.name}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer Settings */}
      <div className="flex flex-col items-center w-full px-2">
        <button
          className={`flex items-center p-2 rounded-md hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-100 transition-colors group w-full cursor-pointer ${
            isSidebarCollapsed ? 'justify-center' : 'justify-center lg:justify-start'
          }`}
          title="Settings"
        >
          <Settings className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300 shrink-0" />
          {!isSidebarCollapsed && (
            <span className="hidden lg:block ml-3 text-sm font-medium">Settings</span>
          )}
        </button>
      </div>
    </aside>
  );
}

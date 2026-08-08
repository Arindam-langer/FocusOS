'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession, signIn, signOut } from 'next-auth/react';
import { AuthModal } from '@/components/Core/AuthModal';
import { LogOut } from 'lucide-react';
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
  const { data: session } = useSession();
  
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const error = params.get("error");
      if (error) {
        setAuthError(error);
        setIsAuthModalOpen(true);
        // Clean up the URL so it doesn't stay there on refresh
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, []);

  return (
    <>
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        error={authError} 
      />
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
      <div className="flex flex-col items-center w-full px-2 space-y-2">
        {session ? (
          <button
            onClick={() => signOut()}
            className={`flex items-center p-2 rounded-md hover:bg-zinc-800/50 text-zinc-400 hover:text-red-400 transition-colors group w-full cursor-pointer ${
              isSidebarCollapsed ? 'justify-center' : 'justify-center lg:justify-start'
            }`}
            title="Log out"
          >
            {session.user?.image ? (
              <img src={session.user.image} alt="Profile" className="w-5 h-5 rounded-full border border-zinc-700 group-hover:border-red-400 transition-colors shrink-0" />
            ) : (
              <LogOut className="w-5 h-5 shrink-0" />
            )}
            {!isSidebarCollapsed && (
              <span className="hidden lg:block ml-3 text-sm font-medium truncate">
                {session.user?.name}
              </span>
            )}
          </button>
        ) : (
          <button
            onClick={() => {
              setAuthError(null);
              setIsAuthModalOpen(true);
            }}
            className={`flex items-center p-2 rounded-md hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-100 transition-colors group w-full cursor-pointer ${
              isSidebarCollapsed ? 'justify-center' : 'justify-center lg:justify-start'
            }`}
            title="Sign in with Google"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            {!isSidebarCollapsed && (
              <span className="hidden lg:block ml-3 text-sm font-medium">Log in</span>
            )}
          </button>
        )}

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
    </>
  );
}

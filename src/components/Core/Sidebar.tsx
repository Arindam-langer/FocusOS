'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthModal } from '@/components/Core/AuthModal';
import { LogOut, User } from 'lucide-react';
import {
  LayoutDashboard,
  SquareKanban,
  CheckSquare,
  Timer,
  Music,
  FileText,
  PanelLeftClose,
  PanelLeftOpen,
  PencilRuler,
  Command,
} from 'lucide-react';
import { useCoreStore } from '@/store/useCoreStore';
import { smoothSpring, snappySpring, fastExit, floatingVariants } from '@/lib/motion';

const NAV_ITEMS = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Mind Dumps', href: '/boards', icon: SquareKanban },
  { name: 'Excalidraw', href: '/excalidraw', icon: PencilRuler },
  { name: 'Tasks', href: '/tasks', icon: CheckSquare },
  { name: 'Timer', href: '/timer', icon: Timer },
  { name: 'Music', href: '/music', icon: Music },
  { name: 'Notes', href: '/notes', icon: FileText },
];

export function Sidebar() {
  const { isSidebarCollapsed, toggleSidebar } = useCoreStore();
  const { data: session } = useSession();
  const pathname = usePathname();

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const error = params.get("error");
      if (error) {
        setTimeout(() => {
          setAuthError(error);
          setIsAuthModalOpen(true);
        }, 0);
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
      <motion.aside
        initial={{ x: -64, opacity: 0 }}
        animate={{ x: 0, opacity: 1, width: isSidebarCollapsed ? 64 : 256 }}
        exit={{ x: -64, opacity: 0, transition: fastExit }}
        transition={smoothSpring}
        className="border-r border-[#27272a] bg-[#050507] flex flex-col justify-between h-full py-4 overflow-hidden shrink-0"
      >
        <div className="flex flex-col items-center space-y-6 w-full">
          {/* Header & Collapse Toggle */}
          <div
            className={`flex items-center w-full px-3 ${isSidebarCollapsed ? 'flex-col space-y-3 justify-center' : 'justify-between'
              }`}
          >
            <Link href="/" className="flex items-center group cursor-pointer">
              <div className="w-8 h-8 rounded-lg bg-zinc-100 flex items-center justify-center text-zinc-900 shrink-0 group-hover:bg-white transition-colors shadow-sm">
                <Command className="w-5 h-5" />
              </div>
              <AnimatePresence initial={false}>
                {!isSidebarCollapsed && (
                  <motion.span
                    key="brand-name"
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0, transition: snappySpring }}
                    exit={{ opacity: 0, x: -4, transition: fastExit }}
                    className="hidden lg:block ml-3 font-semibold text-zinc-100 tracking-wide group-hover:text-white transition-colors"
                  >
                    FocusOS
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>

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
          <nav className="flex flex-col space-y-1 w-full px-2 relative">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`relative flex items-center p-2 rounded-md transition-colors group z-10 ${
                    isActive ? 'text-zinc-100' : 'text-zinc-400 hover:text-zinc-100'
                  } ${isSidebarCollapsed ? 'justify-center' : 'justify-center lg:justify-start'}`}
                  title={item.name}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebar-active"
                      className="absolute inset-0 bg-zinc-800/60 rounded-md -z-10"
                      transition={snappySpring}
                    />
                  )}
                  <Icon className="w-5 h-5 shrink-0" />
                  <AnimatePresence initial={false}>
                    {!isSidebarCollapsed && (
                      <motion.span
                        key={item.name}
                        initial={{ opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0, transition: snappySpring }}
                        exit={{ opacity: 0, x: -4, transition: fastExit }}
                        className={`hidden lg:block ml-3 text-sm ${isActive ? 'font-semibold' : 'font-medium'}`}
                      >
                        {item.name}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="flex flex-col items-center w-full px-2 space-y-2">
          {session ? (
            <div className="relative w-full">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className={`flex items-center p-2 rounded-md hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-100 transition-colors group w-full cursor-pointer ${isSidebarCollapsed ? 'justify-center' : 'justify-center lg:justify-start'
                  }`}
                title="Account"
              >
                {session.user?.image ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={session.user.image} alt="Profile" className="w-5 h-5 rounded-full border border-zinc-700 group-hover:border-zinc-500 transition-colors shrink-0" />
                ) : (
                  <User className="w-5 h-5 shrink-0" />
                )}
                <AnimatePresence initial={false}>
                  {!isSidebarCollapsed && (
                    <motion.span
                      key="user-name"
                      initial={{ opacity: 0, x: -4 }}
                      animate={{ opacity: 1, x: 0, transition: snappySpring }}
                      exit={{ opacity: 0, x: -4, transition: fastExit }}
                      className="hidden lg:block ml-3 text-sm font-medium truncate"
                    >
                      {session.user?.name}
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              {/* Profile Dropdown */}
              <AnimatePresence>
                {isDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsDropdownOpen(false)} />
                    <motion.div
                      variants={floatingVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      style={{ transformOrigin: isSidebarCollapsed ? 'bottom left' : 'bottom left' }}
                      className={`absolute z-50 ${isSidebarCollapsed ? 'left-full ml-3 bottom-0' : 'left-0 bottom-full mb-2'} w-48 bg-[#18181b] border border-[#27272a] rounded-lg shadow-xl overflow-hidden py-1`}
                    >
                      <div className="px-3 py-2 border-b border-[#27272a]">
                        <p className="text-sm font-medium text-zinc-200 truncate">{session.user?.name}</p>
                        <p className="text-xs text-zinc-500 truncate">{session.user?.email}</p>
                      </div>
                      <div className="p-1">
                        <button
                          onClick={() => signOut()}
                          className="w-full text-left px-2 py-1.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded transition-colors flex items-center mt-1"
                        >
                          <LogOut className="w-4 h-4 mr-2" />
                          Log out
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              onClick={() => {
                setAuthError(null);
                setIsAuthModalOpen(true);
              }}
              className={`flex items-center p-2 rounded-md hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-100 transition-colors group w-full cursor-pointer ${isSidebarCollapsed ? 'justify-center' : 'justify-center lg:justify-start'
                }`}
              title="Sign in with Google"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <AnimatePresence initial={false}>
                {!isSidebarCollapsed && (
                  <motion.span
                    key="login-label"
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0, transition: snappySpring }}
                    exit={{ opacity: 0, x: -4, transition: fastExit }}
                    className="hidden lg:block ml-3 text-sm font-medium"
                  >
                    Log in
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          )}

          {/* Settings button hidden for now
          <button
            className={`flex items-center p-2 rounded-md hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-100 transition-colors group w-full cursor-pointer ${isSidebarCollapsed ? 'justify-center' : 'justify-center lg:justify-start'
              }`}
            title="Settings"
          >
            <Settings className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300 shrink-0" />
            {!isSidebarCollapsed && (
              <span className="hidden lg:block ml-3 text-sm font-medium">Settings</span>
            )}
          </button>
          */}
        </div>
      </motion.aside>
    </>
  );
}

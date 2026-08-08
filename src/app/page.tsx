'use client';

import React, { useState, useEffect } from "react";
import { Plus, ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useTaskStore } from "@/store/useTaskStore";
import { useSession, signIn, signOut } from "next-auth/react";
import { AuthModal } from "@/components/Core/AuthModal";

export default function DashboardPage() {
  const { data: session } = useSession();
  const { tasks, toggleTask } = useTaskStore();
  const recentTasks = tasks.slice(0, 4);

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
    <div className="flex-1 p-8">
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
        error={authError} 
      />
      <div className="max-w-5xl mx-auto space-y-12">
        <header className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Overview</span>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-100 mt-2">
              Focus Workspace
            </h1>
          </div>
          <div className="flex items-center space-x-3">
            {session ? (
              <div className="flex items-center space-x-4 mr-2">
                <div className="flex items-center space-x-2">
                  {session.user?.image && (
                    <img src={session.user.image} alt="Profile" className="w-6 h-6 rounded-full border border-zinc-800" />
                  )}
                  <span className="text-sm font-medium text-zinc-300">{session.user?.name}</span>
                </div>
                <button
                  onClick={() => signOut()}
                  className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  Log out
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setAuthError(null);
                  setIsAuthModalOpen(true);
                }}
                className="flex items-center space-x-2 bg-[#18181b] border border-[#27272a] text-zinc-300 px-3 py-1.5 rounded-md hover:bg-zinc-800 hover:text-zinc-100 transition-colors font-medium text-sm mr-2"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span>Google</span>
              </button>
            )}
            
            <Link href="/boards" className="flex items-center space-x-2 bg-zinc-100 text-zinc-900 px-4 py-2 rounded-md hover:bg-white transition-colors font-medium text-sm">
              <Plus className="w-4 h-4" />
              <span>New Board</span>
            </Link>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Recent Boards Section */}
          <section className="col-span-1 md:col-span-2 lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-zinc-100">Recent Boards</h2>
              <Link href="/boards" className="text-sm text-zinc-400 hover:text-zinc-100 flex items-center transition-colors">
                View all <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: "System Architecture", updated: "Updated 2h ago" },
                { title: "Product Roadmap", updated: "Updated yesterday" }
              ].map((board, i) => (
                <div key={i} className="aspect-video bg-[#0f0f12] border border-[#27272a] rounded-xl hover:border-zinc-600 transition-colors cursor-pointer group relative overflow-hidden flex flex-col justify-end p-4">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent z-10"></div>
                  <div className="relative z-20">
                    <h3 className="text-zinc-100 font-medium">{board.title}</h3>
                    <p className="text-xs text-zinc-400 mt-1">{board.updated}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Today's Tasks Section */}
          <section className="col-span-1 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-zinc-100">Today's Focus</h2>
              <Link href="/tasks" className="text-xs text-zinc-400 hover:text-zinc-100 transition-colors">
                View all
              </Link>
            </div>
            <div className="bg-[#0f0f12] border border-[#27272a] rounded-xl p-4 space-y-3">
              {recentTasks.length === 0 ? (
                <p className="text-xs text-zinc-500 py-2">No active tasks for today.</p>
              ) : (
                recentTasks.map((task) => (
                  <div key={task.id} className="flex items-start space-x-3 group">
                    <button
                      onClick={() => toggleTask(task.id)}
                      className={`mt-0.5 w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center transition-colors cursor-pointer ${
                        task.completed
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
                          : 'border-zinc-700 hover:border-zinc-500 bg-zinc-900'
                      }`}
                    >
                      {task.completed && <Check className="w-3 h-3" />}
                    </button>
                    <span
                      className={`text-sm ${
                        task.completed ? 'text-zinc-500 line-through' : 'text-zinc-300 group-hover:text-zinc-100'
                      } transition-colors flex-1 truncate`}
                    >
                      {task.title}
                    </span>
                  </div>
                ))
              )}
              <Link
                href="/tasks"
                className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center pt-2 border-t border-zinc-800/80 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Task
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

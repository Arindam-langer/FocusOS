'use client';

import React, { useEffect, useState } from "react";
import { Plus, ArrowRight, Check, SquareKanban, FileText } from "lucide-react";
import Link from "next/link";
import { useTaskStore } from "@/store/useTaskStore";
import { useNoteStore } from "@/store/useNoteStore";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion, Variants } from "framer-motion";
import { snappySpring } from "@/lib/motion";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', visualDuration: 0.4, bounce: 0.15 }
  }
};

interface Board {
  id: string;
  title: string;
  updated_at: string;
}

export default function DashboardPage() {
  const { status } = useSession();
  const router = useRouter();

  // Tasks
  const { tasks, toggleTask } = useTaskStore();
  const recentTasks = tasks.slice(0, 4);

  // Notes
  const { notes, fetchNotes, fetchNote } = useNoteStore();
  const recentNotes = notes.slice(0, 3);

  // Boards
  const [boards, setBoards] = useState<Board[]>([]);

  useEffect(() => {
    if (status === 'authenticated') {
      fetchNotes();
      fetch('/api/boards')
        .then(res => res.ok ? res.json() : [])
        .then(data => setBoards(data.slice(0, 2)))
        .catch(console.error);
    }
  }, [status, fetchNotes]);

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  }

  return (
    <div className="flex-1 p-8 overflow-y-auto">
      <motion.div 
        className="max-w-6xl mx-auto space-y-10 pb-20"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.header variants={itemVariants} className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Overview</span>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-100 mt-2">
              Focus Workspace
            </h1>
          </div>
          <div className="flex items-center space-x-3">
            <Link href="/tasks" className="flex items-center space-x-2 bg-zinc-100 text-zinc-900 px-4 py-2 rounded-md hover:bg-white transition-colors font-medium text-sm">
              <Plus className="w-4 h-4" />
              <span>New Task</span>
            </Link>
          </div>
        </motion.header>

        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column: Boards & Notes */}
          {status === 'authenticated' ? (
            <div className="lg:col-span-2 space-y-6">
              
              {/* Mind Dumps Section */}
              <motion.section variants={itemVariants} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-zinc-100 flex items-center">
                    <SquareKanban className="w-5 h-5 mr-2 text-zinc-400" />
                    Recent Mind Dumps
                  </h2>
                  <Link href="/boards" className="text-sm text-zinc-400 hover:text-zinc-100 flex items-center transition-colors">
                    View all <ArrowRight className="w-4 h-4 ml-1" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {boards.length === 0 ? (
                    <div className="col-span-2 border border-dashed border-zinc-800 rounded-xl p-8 text-center text-sm text-zinc-500">
                      No mind dumps yet.
                    </div>
                  ) : (
                    boards.map((board) => (
                      <motion.div 
                        key={board.id} 
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        transition={snappySpring}
                        onClick={() => router.push(`/boards/${board.id}`)}
                        className="aspect-[2/1] bg-[#18181b] border border-zinc-800 hover:border-zinc-600 rounded-xl cursor-pointer group flex flex-col justify-end p-5 relative overflow-hidden"
                      >
                        <div className="relative z-20">
                          <h3 className="text-zinc-100 font-medium group-hover:text-white truncate">{board.title}</h3>
                          <p className="text-xs text-zinc-500 mt-1">Updated {formatDate(board.updated_at)}</p>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </motion.section>

              {/* Notes Section */}
              <motion.section variants={itemVariants} className="space-y-4 pt-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-zinc-100 flex items-center">
                    <FileText className="w-5 h-5 mr-2 text-zinc-400" />
                    Recent Notes
                  </h2>
                  <Link href="/notes" className="text-sm text-zinc-400 hover:text-zinc-100 flex items-center transition-colors">
                    View all <ArrowRight className="w-4 h-4 ml-1" />
                  </Link>
                </div>
                <div className="bg-[#0f0f12] border border-[#27272a] rounded-xl overflow-hidden">
                  {recentNotes.length === 0 ? (
                    <div className="p-8 text-center text-sm text-zinc-500">
                      No notes yet.
                    </div>
                  ) : (
                    <div className="divide-y divide-[#27272a]">
                      {recentNotes.map((note) => (
                        <motion.div 
                          key={note.id}
                          whileHover={{ scale: 1.01, x: 2 }}
                          transition={snappySpring}
                          onClick={() => {
                            fetchNote(note.id);
                            router.push('/notes');
                          }}
                          className="p-4 hover:bg-zinc-800/40 transition-colors cursor-pointer group flex items-center justify-between"
                        >
                          <div className="truncate pr-4">
                            <h3 className="text-sm font-medium text-zinc-300 group-hover:text-zinc-100 truncate">
                              {note.title || 'Untitled Note'}
                            </h3>
                          </div>
                          <span className="text-xs text-zinc-600 group-hover:text-zinc-400 whitespace-nowrap">
                            {formatDate(note.updated_at)}
                          </span>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.section>
              </div>
            ) : (
              <motion.div variants={itemVariants} className="lg:col-span-2 border border-dashed border-zinc-800 rounded-xl p-8 text-center text-zinc-500 flex flex-col items-center justify-center space-y-3">
                <FileText className="w-8 h-8 text-zinc-700" />
                <p>Please log in from the sidebar to view your cloud notes and mind dumps.</p>
              </motion.div>
            )}

            {/* Right Column: Tasks (Always visible) */}
            <div className="space-y-6">
              <motion.section variants={itemVariants} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-zinc-100 flex items-center">
                    <Check className="w-5 h-5 mr-2 text-zinc-400" />
                    Today&apos;s Focus
                  </h2>
                  <Link href="/tasks" className="text-xs text-zinc-400 hover:text-zinc-100 transition-colors">
                    View all
                  </Link>
                </div>
                <div className="bg-[#0f0f12] border border-[#27272a] rounded-xl p-4 space-y-3">
                  {recentTasks.length === 0 ? (
                    <p className="text-xs text-zinc-500 py-2 text-center">No active tasks for today.</p>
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
                    className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center pt-2 border-t border-zinc-800/80 transition-colors justify-center mt-2"
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" /> Add Task
                  </Link>
                </div>
              </motion.section>
            </div>

        </motion.div>
      </motion.div>
    </div>
  );
}

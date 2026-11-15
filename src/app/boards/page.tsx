'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, SquareKanban } from 'lucide-react';
import { ConfirmModal } from '@/components/Core/ConfirmModal';
import { motion, AnimatePresence } from 'framer-motion';
import { snappySpring, listItemVariants } from '@/lib/motion';

interface Board {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export default function BoardsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [boards, setBoards] = useState<Board[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [boardToDelete, setBoardToDelete] = useState<string | null>(null);

  useEffect(() => {
    const fetchBoards = async () => {
      try {
        const res = await fetch('/api/boards');
        if (res.ok) {
          const data = await res.json();
          setBoards(data);
        }
      } catch (e) {
        console.error('Failed to fetch boards:', e);
      } finally {
        setIsLoading(false);
      }
    };

    if (status === 'authenticated') {
      fetchBoards();
    } else if (status === 'unauthenticated') {
      setTimeout(() => setIsLoading(false), 0);
    }
  }, [status]);


  async function createBoard() {
    try {
      const res = await fetch('/api/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Untitled Board' }),
      });
      if (res.ok) {
        const board = await res.json();
        router.push(`/boards/${board.id}`);
      }
    } catch (e) {
      console.error('Failed to create board:', e);
    }
  }

  async function deleteBoard(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    setBoardToDelete(id);
  }

  async function executeDelete(id: string) {
    try {
      const res = await fetch(`/api/boards/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setBoards((prev) => prev.filter((b) => b.id !== id));
      }
    } catch (err) {
      console.error('Failed to delete board:', err);
    }
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  return (
    <>
      <ConfirmModal
        isOpen={!!boardToDelete}
        onClose={() => setBoardToDelete(null)}
        onConfirm={() => {
          if (boardToDelete) {
            executeDelete(boardToDelete);
          }
        }}
        title="Delete Mind Dump"
        message="Are you sure you want to delete this mind dump? This action cannot be undone."
        confirmText="Delete"
      />
      <div className="flex-1 p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">
              Workspace
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-100 mt-2">
              Mind Dumps
            </h1>
          </div>
          {status === 'authenticated' && (
            <button
              onClick={createBoard}
              className="flex items-center space-x-2 bg-zinc-100 text-zinc-900 px-4 py-2 rounded-md hover:bg-white transition-colors font-medium text-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Dump</span>
            </button>
          )}
        </header>

        {status === 'unauthenticated' && (
          <div className="border border-dashed border-zinc-800 rounded-xl p-12 text-center">
            <p className="text-zinc-400 text-sm">
              Sign in to create and manage your mind dumps.
            </p>
          </div>
        )}

        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-36 rounded-xl bg-zinc-900/50 border border-zinc-800/50 animate-pulse"
              />
            ))}
          </div>
        )}

        {!isLoading && status === 'authenticated' && boards.length === 0 && (
          <div className="border border-dashed border-zinc-800 rounded-xl p-12 text-center">
            <SquareKanban className="w-10 h-10 text-zinc-600 mx-auto mb-4" />
            <p className="text-zinc-400 text-sm">
              No mind dumps yet. Create your first workspace to get started.
            </p>
          </div>
        )}

        {!isLoading && boards.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {boards.map((board) => (
                <motion.div
                  key={board.id}
                  layout
                  variants={listItemVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={snappySpring}
                  onClick={() => router.push(`/boards/${board.id}`)}
                  className="group relative h-36 rounded-xl bg-[#18181b] border border-zinc-800 hover:border-zinc-700 p-5 flex flex-col justify-between cursor-pointer"
                >
                  <h3 className="text-sm font-semibold text-zinc-200 group-hover:text-zinc-100 truncate">
                    {board.title}
                  </h3>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-500">
                      {formatDate(board.updated_at)}
                    </span>
                    <button
                      onClick={(e) => deleteBoard(board.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                      title="Delete mind dump"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
    </>
  );
}

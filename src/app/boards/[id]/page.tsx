'use client';

import React, { useEffect, useState, use } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Canvas } from '@/components/Board/Canvas';
import { useBoardStore } from '@/store/useBoardStore';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function BoardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { status } = useSession();
  const router = useRouter();
  const { setBoardId, setBoardTitle, boardTitle, setObjects } = useBoardStore();
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/boards');
      return;
    }

    if (status === 'authenticated') {
      fetchBoard();
    }
  }, [status, id]);

  async function fetchBoard() {
    try {
      const res = await fetch(`/api/boards/${id}`);
      if (res.ok) {
        const data = await res.json();
        setBoardId(data.id);
        setBoardTitle(data.title);

        // Map DB objects to store format
        const mappedObjects = (data.objects || []).map((o: any) => ({
          id: o.id,
          type: o.type,
          x: o.x,
          y: o.y,
          width: o.width,
          height: o.height,
          content: o.content,
          zIndex: o.z_index,
        }));
        setObjects(mappedObjects);
      } else if (res.status === 404) {
        setNotFound(true);
      }
    } catch (e) {
      console.error('Failed to fetch board:', e);
    } finally {
      setIsLoading(false);
    }
  }

  if (notFound) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-zinc-400 text-sm">Board not found.</p>
          <Link href="/boards" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors">
            Back to Boards
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-zinc-700 border-t-zinc-400 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 h-full relative flex flex-col">
      {/* Board Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#0a0a0e] border-b border-zinc-800/50 z-10">
        <div className="flex items-center space-x-3">
          <Link
            href="/boards"
            className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/50 transition-colors"
            title="Back to Boards"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <span className="text-sm font-medium text-zinc-300 truncate max-w-xs">
            {boardTitle}
          </span>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1">
        <Canvas />
      </div>
    </div>
  );
}

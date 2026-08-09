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
  const { setBoardId, setBoardTitle, boardTitle, setObjects, objects, isDirty, markClean } = useBoardStore();
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/boards');
      return;
    }

    if (status === 'authenticated') {
      const fetchBoard = async () => {
        try {
          const res = await fetch(`/api/boards/${id}`);
          if (res.ok) {
            const data = await res.json();
            setBoardId(data.id);
            setBoardTitle(data.title);

            // Map DB objects to store format
            const mappedObjects = (data.objects || []).map((o: { id: string, type: string, x: number, y: number, width: number, height: number, content: string, z_index: number }) => ({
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
      };

      fetchBoard();
    }
  }, [status, id, router, setBoardId, setBoardTitle, setObjects, setNotFound]);

  // Debounced Auto-Save
  useEffect(() => {
    if (!isDirty || isLoading || notFound) return;

    setTimeout(() => setSaveStatus('saving'), 0);
    
    const timeout = setTimeout(async () => {
      try {
        // Save objects
        const res = await fetch(`/api/boards/${id}/objects`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ objects }),
        });
        
        // Save title
        await fetch(`/api/boards/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: boardTitle }),
        });
        
        if (res.ok) {
          markClean();
          setSaveStatus('saved');
          setTimeout(() => {
            setSaveStatus((current) => current === 'saved' ? 'idle' : current);
          }, 2000);
        }
      } catch (e) {
        console.error("Save error", e);
      }
    }, 1000); // 1s debounce

    return () => clearTimeout(timeout);
  }, [isDirty, objects, boardTitle, id, isLoading, notFound, markClean]);


  if (notFound) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-zinc-400 text-sm">Board not found.</p>
          <Link href="/boards" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors">
            Back to Mind Dumps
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
            title="Back to Mind Dumps"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <input 
            type="text"
            value={boardTitle}
            onChange={(e) => setBoardTitle(e.target.value)}
            className="text-sm font-medium text-zinc-300 bg-transparent outline-none hover:bg-zinc-800/50 focus:bg-zinc-800/50 px-2 py-1 rounded transition-colors w-48 truncate"
          />
        </div>
        <div className="flex items-center">
          {saveStatus === 'saving' && <span className="text-xs text-zinc-500 animate-pulse">Saving...</span>}
          {saveStatus === 'saved' && <span className="text-xs text-emerald-500">Saved</span>}
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1">
        <Canvas />
      </div>
    </div>
  );
}

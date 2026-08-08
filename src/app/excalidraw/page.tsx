'use client';
import React from 'react';
import dynamic from 'next/dynamic';

const ExcalidrawWrapper = dynamic(
  () => import('@/components/ExcalidrawWrapper'),
  { ssr: false }
);

export default function ExcalidrawPage() {
  return (
    <div className="flex-1 flex flex-col h-full bg-[#121212]">
      {/* Header */}
      <div className="px-8 py-6 border-b border-zinc-800">
        <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">
          Module
        </span>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-100 mt-1">
          Excalidraw
        </h1>
      </div>

      {/* Excalidraw Canvas */}
      <ExcalidrawWrapper />
    </div>
  );
}
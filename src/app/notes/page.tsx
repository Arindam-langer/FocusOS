import React from 'react';

export default function NotesPage() {
  return (
    <div className="flex-1 p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <header>
          <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Knowledge</span>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-100 mt-2">Markdown Notes</h1>
        </header>
        <div className="border border-dashed border-zinc-800 rounded-xl p-12 text-center">
          <p className="text-zinc-400 text-sm">Markdown notebook coming in Phase 3.</p>
        </div>
      </div>
    </div>
  );
}

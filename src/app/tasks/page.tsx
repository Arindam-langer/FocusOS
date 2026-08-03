import React from 'react';

export default function TasksPage() {
  return (
    <div className="flex-1 p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <header>
          <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Productivity</span>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-100 mt-2">Tasks</h1>
        </header>
        <div className="border border-dashed border-zinc-800 rounded-xl p-12 text-center">
          <p className="text-zinc-400 text-sm">Task manager module coming in Phase 1.</p>
        </div>
      </div>
    </div>
  );
}

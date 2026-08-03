import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { TaskPriority, useTaskStore } from '@/store/useTaskStore';

export function TaskInput() {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState('');
  const { addTask } = useTaskStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask(title.trim(), priority, category.trim() || 'General');
    setTitle('');
    setCategory('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 bg-[#0f0f12] border border-[#27272a] rounded-xl p-4">
      <div className="flex items-center space-x-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="flex items-center space-x-1 bg-zinc-100 text-zinc-900 px-3 py-1.5 rounded-md hover:bg-white disabled:opacity-40 disabled:hover:bg-zinc-100 text-xs font-medium transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Task</span>
        </button>
      </div>

      <div className="flex items-center space-x-3 pt-2 border-t border-zinc-800/60 text-xs">
        <div className="flex items-center space-x-1">
          <span className="text-zinc-500 font-mono">Priority:</span>
          {(['low', 'medium', 'high'] as TaskPriority[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPriority(p)}
              className={`px-2 py-0.5 rounded capitalize font-mono text-[11px] transition-colors cursor-pointer ${
                priority === p
                  ? 'bg-zinc-200 text-zinc-900 font-medium'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-1 border-l border-zinc-800 pl-3">
          <span className="text-zinc-500 font-mono">Category:</span>
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. Core, UI"
            className="bg-transparent text-xs text-zinc-300 placeholder-zinc-600 focus:outline-none w-24"
          />
        </div>
      </div>
    </form>
  );
}

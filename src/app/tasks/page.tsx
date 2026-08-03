'use client';

import React from 'react';
import { TaskInput } from '@/components/Tasks/TaskInput';
import { TaskItem } from '@/components/Tasks/TaskItem';
import { useTaskStore } from '@/store/useTaskStore';

export default function TasksPage() {
  const { tasks, filter, setFilter, categoryFilter, setCategoryFilter } = useTaskStore();

  const categories = Array.from(new Set(tasks.map((t) => t.category)));

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active' && task.completed) return false;
    if (filter === 'completed' && !task.completed) return false;
    if (categoryFilter && task.category !== categoryFilter) return false;
    return true;
  });

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="flex-1 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-zinc-500">Productivity</span>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-100 mt-1">Tasks</h1>
          </div>
          <div className="text-right">
            <span className="text-xs font-mono text-zinc-400">Progress</span>
            <p className="text-sm font-semibold text-zinc-200">
              {completedCount} / {tasks.length} Done
            </p>
          </div>
        </header>

        <TaskInput />

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-zinc-800">
            {/* Status Filters */}
            <div className="flex items-center space-x-1">
              {(['all', 'active', 'completed'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-3 py-1 rounded-md text-xs capitalize font-medium transition-colors cursor-pointer ${
                    filter === f
                      ? 'bg-zinc-800 text-zinc-100'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {/* Category Filters */}
            {categories.length > 0 && (
              <div className="flex items-center space-x-1 text-xs">
                <span className="text-zinc-500 font-mono mr-1">Category:</span>
                <button
                  onClick={() => setCategoryFilter(null)}
                  className={`px-2 py-0.5 rounded font-mono text-[11px] transition-colors cursor-pointer ${
                    categoryFilter === null
                      ? 'bg-zinc-800 text-zinc-200'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(categoryFilter === cat ? null : cat)}
                    className={`px-2 py-0.5 rounded font-mono text-[11px] transition-colors cursor-pointer ${
                      categoryFilter === cat
                        ? 'bg-zinc-800 text-zinc-200'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Task List */}
          <div className="space-y-2">
            {filteredTasks.length === 0 ? (
              <div className="border border-dashed border-zinc-800/80 rounded-xl p-8 text-center">
                <p className="text-zinc-500 text-sm">No tasks found in this view.</p>
              </div>
            ) : (
              filteredTasks.map((task) => <TaskItem key={task.id} task={task} />)
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

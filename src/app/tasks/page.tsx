'use client';

import React, { useState } from 'react';
import { Plus, X, ArrowUpDown, Filter } from 'lucide-react';
import { TaskInput } from '@/components/Tasks/TaskInput';
import { TaskItem } from '@/components/Tasks/TaskItem';
import { AnimatePresence, motion } from 'framer-motion';
import { SortOption, TaskPriority, useTaskStore } from '@/store/useTaskStore';
import { CustomSelect } from '@/components/UI/CustomSelect';
import { snappySpring, fastExit } from '@/lib/motion';

const priorityWeight: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

const sortOptions = [
  { label: 'Priority: High to Low', value: 'priority-desc' },
  { label: 'Priority: Low to High', value: 'priority-asc' },
  { label: 'Date: Newest First', value: 'newest' },
];

export default function TasksPage() {
  const {
    tasks,
    categories,
    filter,
    setFilter,
    categoryFilter,
    setCategoryFilter,
    sortBy,
    setSortBy,
    addCategory,
    deleteCategory,
  } = useTaskStore();

  const [newCatInput, setNewCatInput] = useState('');
  const [showAddCat, setShowAddCat] = useState(false);

  const handleAddCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatInput.trim()) return;
    addCategory(newCatInput.trim());
    setNewCatInput('');
    setShowAddCat(false);
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active' && task.completed) return false;
    if (filter === 'completed' && !task.completed) return false;
    if (categoryFilter && task.category !== categoryFilter) return false;
    return true;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'priority-desc') {
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    }
    if (sortBy === 'priority-asc') {
      return priorityWeight[a.priority] - priorityWeight[b.priority];
    }
    return b.createdAt - a.createdAt;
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
          {/* Top Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-zinc-800">
            {/* Status Filters */}
            <div className="flex items-center space-x-1">
              {(['all', 'active', 'completed'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className="relative px-3 py-1 rounded-md text-xs capitalize font-medium cursor-pointer"
                >
                  {filter === f && (
                    <motion.div
                      layoutId="task-filter-pill"
                      className="absolute inset-0 bg-zinc-800 rounded-md"
                      transition={snappySpring}
                    />
                  )}
                  <span
                    className={`relative z-10 transition-colors ${
                      filter === f
                        ? 'text-zinc-100 font-semibold'
                        : 'text-zinc-500 hover:text-zinc-300'
                    }`}
                  >
                    {f}
                  </span>
                </button>
              ))}
            </div>

            {/* Sorting Controls */}
            <div className="flex items-center space-x-2 text-xs">
              <span className="text-zinc-500 font-mono flex items-center">
                <ArrowUpDown className="w-3 h-3 mr-1 text-zinc-400" /> Sort:
              </span>
              <CustomSelect
                options={sortOptions}
                value={sortBy}
                onChange={(val) => setSortBy(val as SortOption)}
                className="w-44"
              />
            </div>
          </div>

          {/* Multi-Line Wrapping Categories Bar */}
          <div className="bg-[#0f0f12] border border-[#27272a] rounded-lg p-3 space-y-2">
            <div className="flex items-center justify-between text-xs text-zinc-500 font-mono">
              <span className="flex items-center">
                <Filter className="w-3 h-3 mr-1 text-zinc-500" /> Categories
              </span>
              <span>{categories.length} total</span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                onClick={() => setCategoryFilter(null)}
                className="relative px-2.5 py-1 rounded font-mono text-[11px] cursor-pointer"
              >
                {categoryFilter === null && (
                  <motion.div
                    layoutId="category-active-pill"
                    className="absolute inset-0 bg-zinc-100 rounded"
                    transition={snappySpring}
                  />
                )}
                <span
                  className={`relative z-10 transition-colors ${
                    categoryFilter === null
                      ? 'text-zinc-900 font-medium'
                      : 'text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                  }`}
                >
                  All ({tasks.length})
                </span>
              </button>

              {categories.map((cat) => {
                const count = tasks.filter((t) => t.category === cat).length;
                return (
                  <div key={cat} className="group relative flex items-center">
                    <button
                      onClick={() => setCategoryFilter(categoryFilter === cat ? null : cat)}
                      className="relative px-2.5 py-1 rounded font-mono text-[11px] cursor-pointer flex items-center space-x-1"
                    >
                      {categoryFilter === cat && (
                        <motion.div
                          layoutId="category-active-pill"
                          className="absolute inset-0 bg-zinc-100 rounded"
                          transition={snappySpring}
                        />
                      )}
                      <span
                        className={`relative z-10 transition-colors flex items-center space-x-1 ${
                          categoryFilter === cat
                            ? 'text-zinc-900 font-medium'
                            : 'text-zinc-400 border border-zinc-800 hover:text-zinc-200'
                        }`}
                      >
                        <span>{cat}</span>
                        <span className="opacity-60 text-[10px]">({count})</span>
                      </span>
                    </button>
                    {cat !== 'General' && (
                      <button
                        onClick={() => deleteCategory(cat)}
                        className="hidden group-hover:flex ml-1 text-zinc-600 hover:text-rose-400 cursor-pointer p-0.5"
                        title={`Delete ${cat}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}

              <AnimatePresence mode="wait">
                {!showAddCat ? (
                  <motion.button
                    key="add-cat-btn"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: snappySpring }}
                    exit={{ opacity: 0, transition: fastExit }}
                    onClick={() => setShowAddCat(true)}
                    className="px-2.5 py-1 rounded font-mono text-[11px] text-zinc-400 hover:text-zinc-200 flex items-center border border-dashed border-zinc-700 hover:border-zinc-500 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3 mr-1" /> Add Category
                  </motion.button>
                ) : (
                  <motion.form
                    key="add-cat-form"
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0, transition: snappySpring }}
                    exit={{ opacity: 0, transition: fastExit }}
                    onSubmit={handleAddCategorySubmit}
                    className="flex items-center space-x-1"
                  >
                    <input
                      type="text"
                      value={newCatInput}
                      onChange={(e) => setNewCatInput(e.target.value)}
                      placeholder="Category name"
                      autoFocus
                      className="bg-zinc-800 text-[11px] font-mono text-zinc-200 border border-zinc-700 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-zinc-600 w-28"
                    />
                    <button
                      type="submit"
                      className="bg-zinc-200 text-zinc-900 text-[11px] font-mono px-2 py-1 rounded cursor-pointer hover:bg-white"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddCat(false)}
                      className="text-zinc-500 hover:text-zinc-300 p-1 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Task List */}
          <div className="space-y-2 pt-2">
            <AnimatePresence mode="popLayout">
              {sortedTasks.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  exit={{ opacity: 0 }} 
                  className="border border-dashed border-zinc-800/80 rounded-xl p-8 text-center"
                >
                  <p className="text-zinc-500 text-sm">No tasks found matching your filter criteria.</p>
                </motion.div>
              ) : (
                sortedTasks.map((task) => <TaskItem key={task.id} task={task} />)
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

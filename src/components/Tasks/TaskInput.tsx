import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { TaskPriority, useTaskStore } from '@/store/useTaskStore';
import { CustomSelect } from '@/components/UI/CustomSelect';

export function TaskInput() {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState('General');
  const [customCategory, setCustomCategory] = useState('');
  const [isCustom, setIsCustom] = useState(false);

  const { addTask, categories } = useTaskStore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const selectedCat = isCustom ? customCategory.trim() || 'General' : category;
    addTask(title.trim(), priority, selectedCat);

    setTitle('');
    setCustomCategory('');
    setIsCustom(false);
  };

  const selectOptions = [
    ...categories.map((cat) => ({ label: cat, value: cat })),
    { label: '+ New Category', value: '__custom__' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-3 bg-[#0f0f12] border border-[#27272a] rounded-xl p-4">
      <div className="flex items-center space-x-2">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="What needs to be done?"
          className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-0"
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
          {!isCustom ? (
            <CustomSelect
              options={selectOptions}
              value={category}
              onChange={(val) => {
                if (val === '__custom__') {
                  setIsCustom(true);
                } else {
                  setCategory(val);
                }
              }}
            />
          ) : (
            <div className="flex items-center space-x-1">
              <input
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Category name"
                autoFocus
                className="bg-zinc-800 text-xs text-zinc-200 border border-zinc-700 rounded px-2 py-0.5 focus:outline-none focus:ring-1 focus:ring-zinc-600 w-28"
              />
              <button
                type="button"
                onClick={() => setIsCustom(false)}
                className="text-zinc-500 hover:text-zinc-300 text-[10px] underline cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}

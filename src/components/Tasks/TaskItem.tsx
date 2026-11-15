import React from 'react';
import { Check, Trash2 } from 'lucide-react';
import { Task, useTaskStore } from '@/store/useTaskStore';
import { motion } from 'framer-motion';
import { snappySpring, fastExit } from '@/lib/motion';

const priorityColors = {
  low: 'text-zinc-500 bg-zinc-900 border-zinc-800',
  medium: 'text-amber-400/90 bg-amber-500/10 border-amber-500/20',
  high: 'text-rose-400/90 bg-rose-500/10 border-rose-500/20',
};

export function TaskItem({ task }: { task: Task }) {
  const { toggleTask, deleteTask } = useTaskStore();

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95, transition: fastExit }}
      whileHover={{ scale: 1.015 }}
      whileTap={{ scale: 0.98 }}
      transition={snappySpring}
      className="group flex items-center justify-between p-3 rounded-lg bg-[#0f0f12] border border-[#27272a] hover:border-zinc-700"
    >
      <div className="flex items-center space-x-3 flex-1 min-w-0 pr-4">
        <motion.button
          onClick={() => toggleTask(task.id)}
          whileTap={{ scale: 0.86 }}
          transition={snappySpring}
          className={`w-5 h-5 rounded border flex-shrink-0 flex items-center justify-center transition-colors cursor-pointer ${
            task.completed
              ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400'
              : 'border-zinc-700 hover:border-zinc-500 bg-zinc-900'
          }`}
        >
          {task.completed && <Check className="w-3.5 h-3.5" />}
        </motion.button>
        <span
          className={`text-sm truncate transition-colors ${
            task.completed ? 'text-zinc-500 line-through' : 'text-zinc-200 group-hover:text-zinc-100'
          }`}
        >
          {task.title}
        </span>
      </div>

      <div className="flex items-center space-x-2 shrink-0">
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400">
          {task.category}
        </span>
        <span
          className={`text-[10px] font-mono tracking-wider uppercase px-2 py-0.5 rounded border ${
            priorityColors[task.priority]
          }`}
        >
          {task.priority}
        </span>
        <button
          onClick={() => deleteTask(task.id)}
          className="text-zinc-600 hover:text-rose-400 p-1 transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"
          title="Delete Task"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

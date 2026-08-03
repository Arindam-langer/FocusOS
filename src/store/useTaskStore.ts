import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: TaskPriority;
  category: string;
  createdAt: number;
}

interface TaskState {
  tasks: Task[];
  filter: 'all' | 'active' | 'completed';
  categoryFilter: string | null;
  addTask: (title: string, priority?: TaskPriority, category?: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  setFilter: (filter: 'all' | 'active' | 'completed') => void;
  setCategoryFilter: (category: string | null) => void;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set) => ({
      tasks: [
        {
          id: '1',
          title: 'Define system architecture and data models',
          completed: true,
          priority: 'high',
          category: 'Core',
          createdAt: Date.now() - 3600000 * 4,
        },
        {
          id: '2',
          title: 'Setup Zustand task manager store with persistence',
          completed: false,
          priority: 'high',
          category: 'Tasks',
          createdAt: Date.now() - 3600000 * 2,
        },
        {
          id: '3',
          title: 'Design high contrast minimal UI elements',
          completed: false,
          priority: 'medium',
          category: 'UI',
          createdAt: Date.now() - 3600000,
        },
      ],
      filter: 'all',
      categoryFilter: null,
      addTask: (title: string, priority: TaskPriority = 'medium', category: string = 'General') =>
        set((state) => ({
          tasks: [
            {
              id: crypto.randomUUID(),
              title,
              completed: false,
              priority,
              category: category.trim() || 'General',
              createdAt: Date.now(),
            },
            ...state.tasks,
          ],
        })),
      toggleTask: (id: string) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
        })),
      deleteTask: (id: string) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        })),
      setFilter: (filter) => set({ filter }),
      setCategoryFilter: (categoryFilter) => set({ categoryFilter }),
    }),
    {
      name: 'focusos-tasks-storage',
    }
  )
);

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type TaskPriority = 'low' | 'medium' | 'high';
export type SortOption = 'newest' | 'priority-desc' | 'priority-asc';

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
  categories: string[];
  filter: 'all' | 'active' | 'completed';
  categoryFilter: string | null;
  sortBy: SortOption;
  addTask: (title: string, priority?: TaskPriority, category?: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  addCategory: (name: string) => void;
  deleteCategory: (name: string) => void;
  setFilter: (filter: 'all' | 'active' | 'completed') => void;
  setCategoryFilter: (category: string | null) => void;
  setSortBy: (sortBy: SortOption) => void;
}

const priorityWeight: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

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
      categories: ['Core', 'Tasks', 'UI', 'General'],
      filter: 'all',
      categoryFilter: null,
      sortBy: 'priority-desc',
      addTask: (title: string, priority: TaskPriority = 'medium', category: string = 'General') =>
        set((state) => {
          const cleanCategory = category.trim() || 'General';
          const newCategories = state.categories.includes(cleanCategory)
            ? state.categories
            : [...state.categories, cleanCategory];

          return {
            categories: newCategories,
            tasks: [
              {
                id: crypto.randomUUID(),
                title,
                completed: false,
                priority,
                category: cleanCategory,
                createdAt: Date.now(),
              },
              ...state.tasks,
            ],
          };
        }),
      toggleTask: (id: string) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
        })),
      deleteTask: (id: string) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        })),
      addCategory: (name: string) =>
        set((state) => {
          const cleanName = name.trim();
          if (!cleanName || state.categories.includes(cleanName)) return state;
          return { categories: [...state.categories, cleanName] };
        }),
      deleteCategory: (name: string) =>
        set((state) => ({
          categories: state.categories.filter((c) => c !== name),
          categoryFilter: state.categoryFilter === name ? null : state.categoryFilter,
        })),
      setFilter: (filter) => set({ filter }),
      setCategoryFilter: (categoryFilter) => set({ categoryFilter }),
      setSortBy: (sortBy) => set({ sortBy }),
    }),
    {
      name: 'focusos-tasks-storage',
    }
  )
);

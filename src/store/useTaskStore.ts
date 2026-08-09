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
  fetchTasks: () => Promise<void>;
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
      addTask: async (title: string, priority: TaskPriority = 'medium', category: string = 'General') => {
        const cleanCategory = category.trim() || 'General';
        const tempId = crypto.randomUUID();
        
        set((state) => {
          const newCategories = state.categories.includes(cleanCategory)
            ? state.categories
            : [...state.categories, cleanCategory];

          return {
            categories: newCategories,
            tasks: [
              {
                id: tempId,
                title,
                completed: false,
                priority,
                category: cleanCategory,
                createdAt: Date.now(),
              },
              ...state.tasks,
            ],
          };
        });

        try {
          const res = await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, priority, category: cleanCategory, status: 'todo' })
          });
          if (res.ok) {
            const dbTask = await res.json();
            set((state) => ({
              tasks: state.tasks.map(t => t.id === tempId ? { ...t, id: dbTask.id } : t)
            }));
          }
        } catch (e) { console.error('API Error:', e); }
      },
      toggleTask: async (id: string) => {
        let currentCompleted = false;
        set((state) => ({
          tasks: state.tasks.map((t) => {
            if (t.id === id) {
              currentCompleted = !t.completed;
              return { ...t, completed: currentCompleted };
            }
            return t;
          }),
        }));
        
        // Skip DB update if it's a temporary local-only ID (rare race condition)
        if (!id.includes('-')) return; 

        try {
          await fetch('/api/tasks', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, status: currentCompleted ? 'done' : 'todo' })
          });
        } catch (e) { console.error('API Error:', e); }
      },
      deleteTask: async (id: string) => {
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== id),
        }));

        try {
          await fetch(`/api/tasks?id=${id}`, {
            method: 'DELETE',
          });
        } catch (e) { console.error('API Error:', e); }
      },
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
      fetchTasks: async () => {
        try {
          const res = await fetch('/api/tasks');
          if (res.ok) {
            const dbTasks = await res.json();
            const mappedTasks = dbTasks.map((t: { id: string; title: string; status: string; priority: string; category: string; created_at: string }) => ({
              id: t.id,
              title: t.title,
              completed: t.status === 'done',
              priority: t.priority as TaskPriority,
              category: t.category || 'General',
              createdAt: new Date(t.created_at).getTime()
            }));
            
            const newCategories = Array.from(new Set(mappedTasks.map((t: Task) => t.category))) as string[];
            
            set((state) => {
              const mergedCategories = Array.from(new Set([...state.categories, ...newCategories]));
              return { tasks: mappedTasks, categories: mergedCategories };
            });
          }
        } catch (e) {
          console.error('Failed to fetch tasks from API', e);
        }
      },
    }),
    {
      name: 'focusos-tasks-storage',
    }
  )
);

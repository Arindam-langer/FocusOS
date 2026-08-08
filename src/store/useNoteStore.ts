import { create } from 'zustand';

export interface Note {
  id: string;
  title: string;
  content: string;
  updated_at: string;
}

interface NoteState {
  notes: Omit<Note, 'content'>[];
  activeNote: Note | null;
  isLoading: boolean;
  isSaving: boolean;

  fetchNotes: () => Promise<void>;
  fetchNote: (id: string) => Promise<void>;
  createNote: (title?: string) => Promise<string | null>;
  updateNote: (id: string, updates: { title?: string; content?: string }) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  setActiveNote: (note: Note | null) => void;
}

export const useNoteStore = create<NoteState>()((set, get) => ({
  notes: [],
  activeNote: null,
  isLoading: false,
  isSaving: false,

  setActiveNote: (note) => set({ activeNote: note }),

  fetchNotes: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch('/api/notes');
      if (res.ok) {
        const notes = await res.json();
        set({ notes, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (e) {
      console.error('Failed to fetch notes:', e);
      set({ isLoading: false });
    }
  },

  fetchNote: async (id) => {
    set({ isLoading: true });
    try {
      const res = await fetch(`/api/notes/${id}`);
      if (res.ok) {
        const activeNote = await res.json();
        set({ activeNote, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch (e) {
      console.error('Failed to fetch note:', e);
      set({ isLoading: false });
    }
  },

  createNote: async (title = 'Untitled Note') => {
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      });
      if (res.ok) {
        const newNote = await res.json();
        set((state) => ({
          notes: [newNote, ...state.notes],
          activeNote: newNote,
        }));
        return newNote.id;
      }
    } catch (e) {
      console.error('Failed to create note:', e);
    }
    return null;
  },

  updateNote: async (id, updates) => {
    // Optimistic UI update
    set((state) => {
      const updatedNotes = state.notes.map((n) =>
        n.id === id ? { ...n, title: updates.title ?? n.title, updated_at: new Date().toISOString() } : n
      );
      
      let updatedActiveNote = state.activeNote;
      if (state.activeNote && state.activeNote.id === id) {
        updatedActiveNote = { ...state.activeNote, ...updates, updated_at: new Date().toISOString() };
      }

      // Sort notes so updated is at the top
      updatedNotes.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());

      return { notes: updatedNotes, activeNote: updatedActiveNote, isSaving: true };
    });

    try {
      const res = await fetch(`/api/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      
      if (res.ok) {
        set({ isSaving: false });
      } else {
        console.error('Failed to save note update');
        set({ isSaving: false });
      }
    } catch (e) {
      console.error('API Error during note update:', e);
      set({ isSaving: false });
    }
  },

  deleteNote: async (id) => {
    set((state) => ({
      notes: state.notes.filter((n) => n.id !== id),
      activeNote: state.activeNote?.id === id ? null : state.activeNote,
    }));

    try {
      await fetch(`/api/notes/${id}`, {
        method: 'DELETE',
      });
    } catch (e) {
      console.error('API Error during note delete:', e);
    }
  },
}));

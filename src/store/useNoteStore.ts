import { create } from 'zustand';

const LOCAL_NOTE_KEY = 'focusos_local_note';

function getLocalNote(): Note | null {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(LOCAL_NOTE_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function saveLocalNote(note: Note) {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_NOTE_KEY, JSON.stringify(note));
  }
}

function deleteLocalNote() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(LOCAL_NOTE_KEY);
  }
}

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

export const useNoteStore = create<NoteState>()((set) => ({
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
      } else if (res.status === 401) {
        const localNote = getLocalNote();
        set({ notes: localNote ? [localNote] : [], isLoading: false });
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
      } else if (res.status === 401) {
        const localNote = getLocalNote();
        if (localNote && localNote.id === id) {
          set({ activeNote: localNote, isLoading: false });
        } else {
          set({ isLoading: false });
        }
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
      } else if (res.status === 401) {
        const existingLocal = getLocalNote();
        if (existingLocal) {
          alert("You can only have one local note. Please sign in to create unlimited notes.");
          return null;
        }

        const newNote: Note = {
          id: 'local-note-1',
          title: title || 'Untitled Note',
          content: '',
          updated_at: new Date().toISOString()
        };
        saveLocalNote(newNote);
        set((state) => ({
          notes: [newNote],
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
      } else if (res.status === 401) {
        if (id === 'local-note-1') {
          const localNote = getLocalNote();
          if (localNote) {
            saveLocalNote({ ...localNote, ...updates, updated_at: new Date().toISOString() });
          }
        }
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
      const res = await fetch(`/api/notes/${id}`, {
        method: 'DELETE',
      });
      
      if (res.status === 401 && id === 'local-note-1') {
        deleteLocalNote();
      }
    } catch (e) {
      console.error('API Error during note delete:', e);
    }
  },
}));

import { create } from 'zustand';

// -- Object Types --

export type BoardObjectType = 'sticky_note' | 'diagram_node' | 'connection';

export interface StickyNoteContent {
  text: string;
  color: string;
}

export interface DiagramNodeContent {
  label: string;
  shape: 'rectangle' | 'rounded' | 'circle';
  color: string;
}

export interface ConnectionContent {
  fromId: string;
  toId: string;
}

export interface BoardObject {
  id: string;
  type: BoardObjectType;
  x: number;
  y: number;
  width: number;
  height: number;
  content: StickyNoteContent | DiagramNodeContent | ConnectionContent;
  zIndex: number;
}

// -- Canvas State --

interface BoardState {
  // Canvas transform
  offsetX: number;
  offsetY: number;
  zoom: number;

  // Board metadata
  boardId: string | null;
  boardTitle: string;

  // Objects on the canvas
  objects: BoardObject[];
  selectedObjectId: string | null;
  maxZIndex: number;

  // Dirty flag for auto-save
  isDirty: boolean;

  // Canvas actions
  setOffset: (x: number, y: number) => void;
  setZoom: (zoom: number, mouseX: number, mouseY: number) => void;
  resetView: () => void;

  // Board actions
  setBoardId: (id: string) => void;
  setBoardTitle: (title: string) => void;

  // Object actions
  addObject: (obj: Omit<BoardObject, 'id' | 'zIndex'>) => void;
  updateObject: (id: string, updates: Partial<BoardObject>) => void;
  deleteObject: (id: string) => void;
  clearObjects: () => void;
  selectObject: (id: string | null) => void;
  bringToFront: (id: string) => void;
  setObjects: (objects: BoardObject[]) => void;

  // Dirty flag
  markClean: () => void;
}

const MIN_ZOOM = 0.1;
const MAX_ZOOM = 5;


export const useBoardStore = create<BoardState>()((set, get) => ({
  offsetX: 0,
  offsetY: 0,
  zoom: 1,

  boardId: null,
  boardTitle: 'Untitled Board',

  objects: [],
  selectedObjectId: null,
  maxZIndex: 0,

  isDirty: false,

  setOffset: (x, y) => set({ offsetX: x, offsetY: y }),

  setZoom: (newZoom, mouseX, mouseY) => {
    const { offsetX, offsetY, zoom: oldZoom } = get();
    const clampedZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, newZoom));

    // Zoom toward cursor: adjust offset so the point under the mouse stays fixed
    const newOffsetX = mouseX - (mouseX - offsetX) * (clampedZoom / oldZoom);
    const newOffsetY = mouseY - (mouseY - offsetY) * (clampedZoom / oldZoom);

    set({ zoom: clampedZoom, offsetX: newOffsetX, offsetY: newOffsetY });
  },

  resetView: () => set({ offsetX: 0, offsetY: 0, zoom: 1 }),

  setBoardId: (id) => set({ boardId: id }),
  setBoardTitle: (title) => set({ boardTitle: title, isDirty: true }),

  addObject: (obj) => {
    const { maxZIndex } = get();
    const newZIndex = maxZIndex + 1;
    const newObj: BoardObject = {
      ...obj,
      id: crypto.randomUUID(),
      zIndex: newZIndex,
    };
    set((state) => ({
      objects: [...state.objects, newObj],
      maxZIndex: newZIndex,
      isDirty: true,
    }));
  },

  updateObject: (id, updates) => {
    set((state) => ({
      objects: state.objects.map((o) => (o.id === id ? { ...o, ...updates } : o)),
      isDirty: true,
    }));
  },

  deleteObject: (id) => {
    set((state) => ({
      objects: state.objects.filter((o) => o.id !== id),
      selectedObjectId: state.selectedObjectId === id ? null : state.selectedObjectId,
      isDirty: true,
    }));
  },

  clearObjects: () => {
    set({
      objects: [],
      selectedObjectId: null,
      isDirty: true,
    });
  },

  selectObject: (id) => set({ selectedObjectId: id }),

  bringToFront: (id) => {
    const { maxZIndex } = get();
    const newZIndex = maxZIndex + 1;
    set((state) => ({
      objects: state.objects.map((o) => (o.id === id ? { ...o, zIndex: newZIndex } : o)),
      maxZIndex: newZIndex,
    }));
  },

  setObjects: (objects) => {
    const maxZ = objects.reduce((max, o) => Math.max(max, o.zIndex), 0);
    set({ objects, maxZIndex: maxZ, isDirty: false });
  },

  markClean: () => set({ isDirty: false }),
}));

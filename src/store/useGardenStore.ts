import { create } from 'zustand';
import type { GardenState, GardenElement, ElementType, ProjectConfig, SunConfig, BoundaryConfig } from '../types/garden';
import { createGardenElement } from '../utils/elementDefaults';

const today = new Date().toISOString().slice(0, 10);

const DEFAULT_SUN: SunConfig = {
  date: today,
  time: '12:00',
};

interface GardenStore extends GardenState {
  // History
  _history: GardenElement[][];
  _historyIndex: number;

  // Project
  setProject: (project: ProjectConfig) => void;
  setBoundary: (patch: Partial<BoundaryConfig>) => void;

  // Elements
  addElement: (type: ElementType, x?: number, y?: number) => GardenElement;
  updateElement: (id: string, patch: Partial<GardenElement>) => void;
  updateElements: (patches: { id: string; patch: Partial<GardenElement> }[]) => void;
  deleteElement: (id: string) => void;
  deleteSelected: () => void;
  duplicateElement: (id: string) => void;

  // Selection
  selectElement: (id: string | null) => void;
  toggleSelectElement: (id: string) => void;
  selectElements: (ids: string[]) => void;
  clearSelection: () => void;

  // View
  setViewMode: (mode: '2d' | '3d') => void;
  setPan: (x: number, y: number) => void;
  setPixelsPerMeter: (ppm: number) => void;
  toggleGrid: () => void;
  toggleLabels: () => void;
  toggleShadows: () => void;
  toggleSnap: () => void;

  // Sun
  setSunConfig: (patch: Partial<SunConfig>) => void;

  // Undo/Redo
  canUndo: () => boolean;
  canRedo: () => boolean;
  undo: () => void;
  redo: () => void;

  // Load
  loadState: (state: GardenState) => void;
}

function pushHistory(state: GardenStore, elements: GardenElement[]): Partial<GardenStore> {
  const history = state._history.slice(0, state._historyIndex + 1);
  const next = [...history, elements].slice(-20);
  return { _history: next, _historyIndex: next.length - 1 };
}

export const useGardenStore = create<GardenStore>((set, get) => ({
  project: null,
  elements: [],
  selectedIds: [],
  sunConfig: DEFAULT_SUN,
  viewMode: '2d',
  pixelsPerMeter: 50,
  panX: 0,
  panY: 0,
  showGrid: true,
  showLabels: true,
  showShadows: true,
  snapToGrid: true,
  _history: [[]],
  _historyIndex: 0,

  setProject: (project) => set({ project }),
  setBoundary: (patch) => set((s) => ({
    project: s.project ? {
      ...s.project,
      boundary: s.project.boundary ? { ...s.project.boundary, ...patch } : null,
    } : null,
  })),

  addElement: (type, x = 1, y = 1) => {
    const el = createGardenElement(type, x, y);
    set((s) => ({
      elements: [...s.elements, el],
      selectedIds: [el.id],
      ...pushHistory(s, [...s.elements, el]),
    }));
    return el;
  },

  updateElement: (id, patch) => {
    set((s) => {
      const elements = s.elements.map(e => e.id === id ? { ...e, ...patch } : e);
      return { elements, ...pushHistory(s, elements) };
    });
  },

  updateElements: (patches) => {
    set((s) => {
      const patchMap = new Map(patches.map(p => [p.id, p.patch]));
      const elements = s.elements.map(e => {
        const p = patchMap.get(e.id);
        return p ? { ...e, ...p } : e;
      });
      return { elements, ...pushHistory(s, elements) };
    });
  },

  deleteElement: (id) => {
    set((s) => {
      const elements = s.elements.filter(e => e.id !== id);
      return {
        elements,
        selectedIds: s.selectedIds.filter(sid => sid !== id),
        ...pushHistory(s, elements),
      };
    });
  },

  deleteSelected: () => {
    set((s) => {
      const ids = new Set(s.selectedIds);
      const elements = s.elements.filter(e => !ids.has(e.id));
      return { elements, selectedIds: [], ...pushHistory(s, elements) };
    });
  },

  duplicateElement: (id) => {
    const el = get().elements.find(e => e.id === id);
    if (!el) return;
    const clone: GardenElement = {
      ...el,
      id: crypto.randomUUID(),
      x: el.x + 0.5,
      y: el.y + 0.5,
    };
    set((s) => ({
      elements: [...s.elements, clone],
      selectedIds: [clone.id],
      ...pushHistory(s, [...s.elements, clone]),
    }));
  },

  selectElement: (id) => set({ selectedIds: id ? [id] : [] }),
  toggleSelectElement: (id) => set((s) => ({
    selectedIds: s.selectedIds.includes(id)
      ? s.selectedIds.filter(i => i !== id)
      : [...s.selectedIds, id],
  })),
  selectElements: (ids) => set({ selectedIds: ids }),
  clearSelection: () => set({ selectedIds: [] }),

  setViewMode: (mode) => set({ viewMode: mode }),
  setPan: (x, y) => set({ panX: x, panY: y }),
  setPixelsPerMeter: (ppm) => set({ pixelsPerMeter: Math.max(5, Math.min(1000, ppm)) }),
  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  toggleLabels: () => set((s) => ({ showLabels: !s.showLabels })),
  toggleShadows: () => set((s) => ({ showShadows: !s.showShadows })),
  toggleSnap: () => set((s) => ({ snapToGrid: !s.snapToGrid })),

  setSunConfig: (patch) => set((s) => ({ sunConfig: { ...s.sunConfig, ...patch } })),

  canUndo: () => get()._historyIndex > 0,
  canRedo: () => get()._historyIndex < get()._history.length - 1,

  undo: () => {
    const { _historyIndex, _history } = get();
    if (_historyIndex <= 0) return;
    const newIndex = _historyIndex - 1;
    set({ elements: _history[newIndex], _historyIndex: newIndex, selectedIds: [] });
  },

  redo: () => {
    const { _historyIndex, _history } = get();
    if (_historyIndex >= _history.length - 1) return;
    const newIndex = _historyIndex + 1;
    set({ elements: _history[newIndex], _historyIndex: newIndex, selectedIds: [] });
  },

  loadState: (state) => set({ ...state, _history: [state.elements], _historyIndex: 0 }),
}));

declare global {
  interface Window {
    __gardenStore?: typeof useGardenStore;
  }
}

if (import.meta.env.DEV) {
  window.__gardenStore = useGardenStore;
}

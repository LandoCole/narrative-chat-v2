import { create } from 'zustand';
import type { Thread, Badge } from '@/lib/types';

interface SpoolStore {
  // State
  threads: Thread[];
  activeThreadId: string | null;
  inputValue: string;
  selectedBadges: Badge[];
  isLoading: boolean;
  sessionId: string;

  // Actions
  setInputValue: (value: string) => void;
  addBadge: (badge: Badge) => void;
  removeBadge: (badgeId: string) => void;
  clearBadges: () => void;
  setLoading: (loading: boolean) => void;
  
  // Thread actions (to be implemented in Phase 5)
  addThread: (thread: Thread) => void;
  updateThread: (id: string, updates: Partial<Thread>) => void;
  setActiveThread: (id: string | null) => void;
  minimizeThread: (id: string) => void;
  expandThread: (id: string) => void;
}

export const useSpoolStore = create<SpoolStore>((set) => ({
  // Initial state
  threads: [],
  activeThreadId: null,
  inputValue: '',
  selectedBadges: [],
  isLoading: false,
  sessionId: crypto.randomUUID(), // Generate session ID on mount

  // Actions
  setInputValue: (value) => set({ inputValue: value }),
  
  addBadge: (badge) =>
    set((state) => ({
      selectedBadges: [...state.selectedBadges, badge],
    })),
  
  removeBadge: (badgeId) =>
    set((state) => ({
      selectedBadges: state.selectedBadges.filter((b) => b.id !== badgeId),
    })),
  
  clearBadges: () => set({ selectedBadges: [] }),
  
  setLoading: (loading) => set({ isLoading: loading }),

  // Thread actions (placeholder for Phase 5)
  addThread: (thread) =>
    set((state) => ({
      threads: [...state.threads, thread],
    })),
  
  updateThread: (id, updates) =>
    set((state) => ({
      threads: state.threads.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      ),
    })),
  
  setActiveThread: (id) => set({ activeThreadId: id }),
  
  minimizeThread: (id) =>
    set((state) => ({
      threads: state.threads.map((t) =>
        t.id === id ? { ...t, is_minimized: true } : t
      ),
    })),
  
  expandThread: (id) =>
    set((state) => ({
      threads: state.threads.map((t) =>
        t.id === id ? { ...t, is_minimized: false } : t
      ),
    })),
}));

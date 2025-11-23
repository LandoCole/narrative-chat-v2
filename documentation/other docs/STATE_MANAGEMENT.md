# State Management

## Overview

State management architecture using Zustand for the Narrative Data Scientist frontend.

---

## Why Zustand?

### Advantages
- **Lightweight**: Only 1KB
- **Simple API**: Minimal boilerplate
- **TypeScript**: Full type safety
- **No Provider**: No context wrapping needed
- **DevTools**: Redux DevTools integration
- **Async**: Built-in async action support

### Comparison to Alternatives

| Feature | Zustand | Redux | Context |
|---------|---------|-------|---------|
| Size | 1KB | 3KB+ | Built-in |
| Boilerplate | Minimal | High | Medium |
| TypeScript | Excellent | Good | Fair |
| DevTools | Yes | Yes | No |
| Learning Curve | Easy | Hard | Easy |

---

## Store Structure

### Main Store: SpoolStore

```typescript
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface SpoolStore {
  // State
  sessionId: string;
  threads: Thread[];
  activeThreadId: string | null;
  inputValue: string;
  selectedBadges: Badge[];
  uploadedFiles: UploadedFile[];
  isLoading: boolean;
  error: ErrorState | null;
  
  // Thread Actions
  addThread: (thread: Thread) => void;
  updateThread: (id: string, updates: Partial<Thread>) => void;
  deleteThread: (id: string) => void;
  setActiveThread: (id: string) => void;
  minimizeThread: (id: string) => void;
  expandThread: (id: string) => void;
  
  // Message Actions
  addMessage: (threadId: string, message: Message) => void;
  
  // Chart Actions
  updateChartSpec: (threadId: string, spec: ObservablePlotSpec) => void;
  loadEditControls: (threadId: string) => Promise<void>;
  
  // Input Actions
  setInputValue: (value: string) => void;
  addBadge: (badge: Badge) => void;
  removeBadge: (badgeId: string) => void;
  clearInput: () => void;
  
  // File Actions
  addFile: (file: UploadedFile) => void;
  removeFile: (fileId: string) => void;
  
  // Async Actions
  sendMessage: () => Promise<void>;
  remixThread: (threadId: string) => Promise<void>;
  exportNotebook: (format: 'ipynb' | 'html') => Promise<void>;
  
  // Error Actions
  setError: (error: ErrorState) => void;
  clearError: () => void;
}
```

---

## Store Implementation

### Basic Store Setup

```typescript
export const useSpoolStore = create<SpoolStore>()(
  devtools(
    (set, get) => ({
      // Initial State
      sessionId: generateUUID(),
      threads: [],
      activeThreadId: null,
      inputValue: '',
      selectedBadges: [],
      uploadedFiles: [],
      isLoading: false,
      error: null,
      
      // Thread Actions
      addThread: (thread) => set((state) => ({
        threads: [...state.threads, thread],
        activeThreadId: thread.id,
      })),
      
      updateThread: (id, updates) => set((state) => ({
        threads: state.threads.map(t => 
          t.id === id ? { ...t, ...updates } : t
        ),
      })),
      
      deleteThread: (id) => set((state) => ({
        threads: state.threads.filter(t => t.id !== id),
        activeThreadId: state.activeThreadId === id ? null : state.activeThreadId,
      })),
      
      setActiveThread: (id) => set((state) => ({
        activeThreadId: id,
        threads: state.threads.map(t => ({
          ...t,
          is_minimized: t.id !== id,
        })),
      })),
      
      minimizeThread: (id) => set((state) => ({
        threads: state.threads.map(t =>
          t.id === id ? { ...t, is_minimized: true } : t
        ),
        activeThreadId: state.activeThreadId === id ? null : state.activeThreadId,
      })),
      
      expandThread: (id) => set((state) => ({
        threads: state.threads.map(t => ({
          ...t,
          is_minimized: t.id !== id,
        })),
        activeThreadId: id,
      })),
      
      // Message Actions
      addMessage: (threadId, message) => set((state) => ({
        threads: state.threads.map(t =>
          t.id === threadId
            ? { ...t, messages: [...t.messages, message] }
            : t
        ),
      })),
      
      // Chart Actions
      updateChartSpec: (threadId, spec) => set((state) => ({
        threads: state.threads.map(t =>
          t.id === threadId && t.chart_card
            ? { ...t, chart_card: { ...t.chart_card, chart_spec: spec } }
            : t
        ),
      })),
      
      loadEditControls: async (threadId) => {
        const thread = get().threads.find(t => t.id === threadId);
        if (!thread?.chart_card) return;
        
        try {
          const response = await fetch('/api/thread/controls', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              thread_id: threadId,
              chart_spec: thread.chart_card.chart_spec,
            }),
          });
          
          const { controls, control_groups } = await response.json();
          
          set((state) => ({
            threads: state.threads.map(t =>
              t.id === threadId && t.chart_card
                ? {
                    ...t,
                    chart_card: {
                      ...t.chart_card,
                      edit_controls: controls,
                      controls_loaded: true,
                    },
                  }
                : t
            ),
          }));
        } catch (error) {
          get().setError({
            type: 'system_error',
            message: 'Failed to load edit controls',
          });
        }
      },
      
      // Input Actions
      setInputValue: (value) => set({ inputValue: value }),
      
      addBadge: (badge) => set((state) => ({
        selectedBadges: [...state.selectedBadges, badge],
      })),
      
      removeBadge: (badgeId) => set((state) => ({
        selectedBadges: state.selectedBadges.filter(b => b.id !== badgeId),
      })),
      
      clearInput: () => set({
        inputValue: '',
        selectedBadges: [],
      }),
      
      // File Actions
      addFile: (file) => set((state) => ({
        uploadedFiles: [...state.uploadedFiles, file],
      })),
      
      removeFile: (fileId) => set((state) => ({
        uploadedFiles: state.uploadedFiles.filter(f => f.id !== fileId),
      })),
      
      // Async Actions
      sendMessage: async () => {
        const { inputValue, selectedBadges, sessionId, activeThreadId } = get();
        
        if (!inputValue.trim()) return;
        
        set({ isLoading: true, error: null });
        
        try {
          const response = await fetch('http://localhost:8000/thread/execute', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              session_id: sessionId,
              thread_id: activeThreadId,
              message: inputValue,
              badges: selectedBadges,
            }),
          });
          
          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message);
          }
          
          const data = await response.json();
          
          // Create or update thread
          const thread: Thread = {
            id: data.thread_id,
            spool_id: sessionId,
            title: data.title,
            summary: '',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            is_minimized: false,
            cell_number: get().threads.length + 1,
            messages: [
              {
                id: generateUUID(),
                thread_id: data.thread_id,
                role: 'user',
                content: inputValue,
                badges: selectedBadges,
                timestamp: new Date().toISOString(),
              },
              {
                id: generateUUID(),
                thread_id: data.thread_id,
                role: 'assistant',
                content: "Here's your chart...",
                timestamp: new Date().toISOString(),
              },
            ],
            chart_card: {
              id: generateUUID(),
              thread_id: data.thread_id,
              chart_spec: data.chart_spec,
              data: data.data,
              data_schema: {},
              is_edit_drawer_open: false,
              controls_loaded: false,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            python_code: data.python_code,
          };
          
          if (activeThreadId) {
            get().updateThread(activeThreadId, thread);
          } else {
            get().addThread(thread);
          }
          
          get().clearInput();
        } catch (error) {
          get().setError({
            type: 'system_error',
            message: error.message,
          });
        } finally {
          set({ isLoading: false });
        }
      },
      
      remixThread: async (threadId) => {
        const { sessionId } = get();
        
        set({ isLoading: true, error: null });
        
        try {
          const response = await fetch('http://localhost:8000/thread/remix', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              session_id: sessionId,
              source_thread_id: threadId,
              new_message: get().inputValue,
              badges: get().selectedBadges,
            }),
          });
          
          const data = await response.json();
          
          // Create new thread
          const newThread: Thread = {
            id: data.thread_id,
            spool_id: sessionId,
            title: data.title,
            summary: '',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            is_minimized: false,
            cell_number: get().threads.length + 1,
            messages: [],
            chart_card: {
              id: generateUUID(),
              thread_id: data.thread_id,
              chart_spec: data.chart_spec,
              data: data.data,
              data_schema: {},
              is_edit_drawer_open: false,
              controls_loaded: false,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            python_code: data.python_code,
          };
          
          get().addThread(newThread);
          get().clearInput();
        } catch (error) {
          get().setError({
            type: 'system_error',
            message: error.message,
          });
        } finally {
          set({ isLoading: false });
        }
      },
      
      exportNotebook: async (format) => {
        const { sessionId } = get();
        
        try {
          const response = await fetch(
            `http://localhost:8000/notebook/export?session_id=${sessionId}&format=${format}`
          );
          
          const blob = await response.blob();
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `notebook.${format}`;
          a.click();
        } catch (error) {
          get().setError({
            type: 'system_error',
            message: 'Failed to export notebook',
          });
        }
      },
      
      // Error Actions
      setError: (error) => set({ error }),
      clearError: () => set({ error: null }),
    })
  )
);
```

---

## Usage in Components

### Reading State

```typescript
function SpoolWindow() {
  const threads = useSpoolStore((state) => state.threads);
  const activeThreadId = useSpoolStore((state) => state.activeThreadId);
  
  return (
    <div>
      {threads.map(thread => (
        <Thread
          key={thread.id}
          thread={thread}
          isActive={thread.id === activeThreadId}
        />
      ))}
    </div>
  );
}
```

### Updating State

```typescript
function InputField() {
  const inputValue = useSpoolStore((state) => state.inputValue);
  const setInputValue = useSpoolStore((state) => state.setInputValue);
  const sendMessage = useSpoolStore((state) => state.sendMessage);
  const isLoading = useSpoolStore((state) => state.isLoading);
  
  return (
    <div>
      <textarea
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        disabled={isLoading}
      />
      <button onClick={sendMessage} disabled={isLoading}>
        Send
      </button>
    </div>
  );
}
```

### Selecting Multiple Values

```typescript
function Thread({ threadId }: { threadId: string }) {
  const thread = useSpoolStore((state) =>
    state.threads.find(t => t.id === threadId)
  );
  const expandThread = useSpoolStore((state) => state.expandThread);
  
  if (!thread) return null;
  
  return (
    <div onClick={() => expandThread(threadId)}>
      <h3>{thread.title}</h3>
    </div>
  );
}
```

---

## Performance Optimization

### Selector Optimization

```typescript
// ❌ Bad: Re-renders on any state change
const state = useSpoolStore();

// ✅ Good: Only re-renders when threads change
const threads = useSpoolStore((state) => state.threads);

// ✅ Better: Only re-renders when specific thread changes
const thread = useSpoolStore((state) =>
  state.threads.find(t => t.id === threadId)
);
```

### Shallow Comparison

```typescript
import { shallow } from 'zustand/shallow';

// Only re-renders when threads or activeThreadId change
const { threads, activeThreadId } = useSpoolStore(
  (state) => ({
    threads: state.threads,
    activeThreadId: state.activeThreadId,
  }),
  shallow
);
```

---

## DevTools Integration

### Setup

```typescript
export const useSpoolStore = create<SpoolStore>()(
  devtools(
    (set, get) => ({
      // ... store implementation
    }),
    {
      name: 'SpoolStore',
      enabled: process.env.NODE_ENV === 'development',
    }
  )
);
```

### Usage
1. Install Redux DevTools browser extension
2. Open DevTools
3. Select "Redux" tab
4. View state changes in real-time

---

## Persistence (Optional)

### LocalStorage Persistence

```typescript
import { persist } from 'zustand/middleware';

export const useSpoolStore = create<SpoolStore>()(
  devtools(
    persist(
      (set, get) => ({
        // ... store implementation
      }),
      {
        name: 'narrative-storage',
        partialize: (state) => ({
          threads: state.threads,
          uploadedFiles: state.uploadedFiles,
        }),
      }
    )
  )
);
```

**Note**: Not used in MVP (sessions are ephemeral)

---

## Testing

### Mock Store for Tests

```typescript
import { create } from 'zustand';

export const createMockStore = (initialState?: Partial<SpoolStore>) => {
  return create<SpoolStore>()((set) => ({
    sessionId: 'test-session',
    threads: [],
    activeThreadId: null,
    inputValue: '',
    selectedBadges: [],
    uploadedFiles: [],
    isLoading: false,
    error: null,
    ...initialState,
    // ... mock actions
  }));
};
```

### Test Example

```typescript
import { renderHook, act } from '@testing-library/react';
import { useSpoolStore } from './store';

test('adds thread', () => {
  const { result } = renderHook(() => useSpoolStore());
  
  act(() => {
    result.current.addThread({
      id: 'thread-1',
      title: 'Test Thread',
      // ... other fields
    });
  });
  
  expect(result.current.threads).toHaveLength(1);
  expect(result.current.threads[0].id).toBe('thread-1');
});
```

---

## Best Practices

### 1. Keep Actions Simple
- One action = one responsibility
- Complex logic in separate functions
- Async actions handle their own errors

### 2. Use Selectors
- Select only what you need
- Avoid selecting entire state
- Use shallow comparison for objects

### 3. Avoid Nested Updates
- Flatten state structure
- Use IDs for relationships
- Normalize data when possible

### 4. Handle Errors
- Set error state in catch blocks
- Clear errors after handling
- Show user-friendly messages

### 5. Type Everything
- Full TypeScript types
- No `any` types
- Use Zod for runtime validation

---

## Changelog

### Version 1.0.0 (2025-11-23)
- Initial state management design
- Zustand store implementation
- DevTools integration
- Testing strategy
- Best practices documented

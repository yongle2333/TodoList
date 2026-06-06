# Todo List 应用 — 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个 React + TypeScript 的 Todo List 应用，支持添加、删除、标记完成，含优先级/标签/截止日期等字段，数据持久化到 localStorage。

**Architecture:** Context + useReducer 集中管理状态，组件只做展示和 dispatch action。filterSort 纯函数处理筛选排序，useLocalStorage 处理持久化。Tailwind CSS v4 负责样式。

**Tech Stack:** React 19, TypeScript 5, Vite, Tailwind CSS v4, Vitest (测试)

---

### Task 1: 项目脚手架

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `index.html`, `src/vite-env.d.ts`

- [ ] **Step 1: 用 Vite 创建项目**

```bash
cd E:/claudeCodeTest/TodoList
pnpm create vite@latest . --template react-ts
```

Expected: 创建 package.json、vite.config.ts、tsconfig 文件、index.html、src/ 目录

- [ ] **Step 2: 安装依赖**

```bash
pnpm add tailwindcss @tailwindcss/vite
pnpm add -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

Expected: 依赖安装成功

- [ ] **Step 3: 配置 Tailwind CSS v4**

Read `vite.config.ts` first, then replace with:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
})
```

- [ ] **Step 4: 配置 index.css**

Replace `src/index.css` with:

```css
@import "tailwindcss";
```

- [ ] **Step 5: 删除模板自带的不需要的文件**

```bash
rm -f src/App.css
```

- [ ] **Step 6: Commit**

```bash
git init
git add -A
git commit -m "chore: scaffold Vite + React + TypeScript + Tailwind CSS v4"
```

---

### Task 2: TypeScript 类型定义

**Files:**
- Create: `src/types/todo.ts`

- [ ] **Step 1: 创建类型文件**

```typescript
// src/types/todo.ts

export type Priority = 'high' | 'medium' | 'low';

export type FilterStatus = 'all' | 'active' | 'completed';

export type SortBy = 'createdAt' | 'priority' | 'dueDate';

export type SortOrder = 'asc' | 'desc';

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  priority: Priority;
  tags: string[];
  dueDate: string | null;
  createdAt: string;
}

export interface TodoFilter {
  status: FilterStatus;
  priority: 'all' | Priority;
  tag: string | null;
  search: string;
}

export interface TodoSort {
  by: SortBy;
  order: SortOrder;
}

export interface TodoState {
  todos: Todo[];
  filter: TodoFilter;
  sort: TodoSort;
}

export type TodoAction =
  | { type: 'ADD_TODO'; payload: { text: string; priority: Priority; tags: string[]; dueDate: string | null } }
  | { type: 'TOGGLE_TODO'; payload: { id: string } }
  | { type: 'DELETE_TODO'; payload: { id: string } }
  | { type: 'EDIT_TODO'; payload: { id: string; updates: Partial<Pick<Todo, 'text' | 'priority' | 'tags' | 'dueDate'>> } }
  | { type: 'SET_FILTER'; payload: Partial<TodoFilter> }
  | { type: 'SET_SORT'; payload: Partial<TodoSort> };
```

- [ ] **Step 2: 验证编译**

```bash
pnpm tsc --noEmit
```

Expected: 无错误

- [ ] **Step 3: Commit**

```bash
git add src/types/todo.ts
git commit -m "feat: add TypeScript type definitions for Todo"
```

---

### Task 3: filterSort 工具函数

**Files:**
- Create: `src/utils/filterSort.ts`
- Create: `src/utils/__tests__/filterSort.test.ts`

- [ ] **Step 1: 创建测试目录和 vitest 配置**

```bash
mkdir -p src/utils/__tests__
```

Read `vite.config.ts`, ensure the `test` field is present:

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
})
```

Also read `tsconfig.app.json`, add vitest types to `compilerOptions.types`:

```json
{
  "compilerOptions": {
    // ... existing config
    "types": ["vitest/globals"]
  }
}
```

- [ ] **Step 2: 编写测试（先写，保证失败）**

```typescript
// src/utils/__tests__/filterSort.test.ts

import { describe, it, expect } from 'vitest';
import { filterAndSort, getUniqueTags } from '../filterSort';
import type { Todo, TodoFilter, TodoSort } from '../../types/todo';

const makeTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: '1',
  text: 'Test todo',
  completed: false,
  priority: 'medium',
  tags: [],
  dueDate: null,
  createdAt: '2026-06-06T00:00:00.000Z',
  ...overrides,
});

const defaultFilter: TodoFilter = {
  status: 'all',
  priority: 'all',
  tag: null,
  search: '',
};

const defaultSort: TodoSort = {
  by: 'createdAt',
  order: 'desc',
};

describe('filterAndSort', () => {
  describe('status filter', () => {
    it('returns all todos when status is "all"', () => {
      const todos = [
        makeTodo({ id: '1', completed: false }),
        makeTodo({ id: '2', completed: true }),
      ];
      const result = filterAndSort(todos, defaultFilter, defaultSort);
      expect(result).toHaveLength(2);
    });

    it('returns only active todos when status is "active"', () => {
      const todos = [
        makeTodo({ id: '1', completed: false }),
        makeTodo({ id: '2', completed: true }),
      ];
      const result = filterAndSort(todos, { ...defaultFilter, status: 'active' }, defaultSort);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('1');
    });

    it('returns only completed todos when status is "completed"', () => {
      const todos = [
        makeTodo({ id: '1', completed: false }),
        makeTodo({ id: '2', completed: true }),
      ];
      const result = filterAndSort(todos, { ...defaultFilter, status: 'completed' }, defaultSort);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('2');
    });
  });

  describe('priority filter', () => {
    it('returns only high priority todos', () => {
      const todos = [
        makeTodo({ id: '1', priority: 'high' }),
        makeTodo({ id: '2', priority: 'low' }),
      ];
      const result = filterAndSort(todos, { ...defaultFilter, priority: 'high' }, defaultSort);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('1');
    });
  });

  describe('tag filter', () => {
    it('returns todos matching a specific tag', () => {
      const todos = [
        makeTodo({ id: '1', tags: ['work'] }),
        makeTodo({ id: '2', tags: ['personal'] }),
      ];
      const result = filterAndSort(todos, { ...defaultFilter, tag: 'work' }, defaultSort);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('1');
    });
  });

  describe('search filter', () => {
    it('returns todos whose text matches search (case insensitive)', () => {
      const todos = [
        makeTodo({ id: '1', text: 'Buy groceries' }),
        makeTodo({ id: '2', text: 'Clean house' }),
        makeTodo({ id: '3', text: 'buy milk' }),
      ];
      const result = filterAndSort(todos, { ...defaultFilter, search: 'buy' }, defaultSort);
      expect(result).toHaveLength(2);
    });
  });

  describe('sort by createdAt', () => {
    it('sorts descending by default (newest first)', () => {
      const todos = [
        makeTodo({ id: '1', createdAt: '2026-01-01T00:00:00.000Z' }),
        makeTodo({ id: '2', createdAt: '2026-06-01T00:00:00.000Z' }),
      ];
      const result = filterAndSort(todos, defaultFilter, { by: 'createdAt', order: 'desc' });
      expect(result[0].id).toBe('2');
      expect(result[1].id).toBe('1');
    });

    it('sorts ascending when order is asc (oldest first)', () => {
      const todos = [
        makeTodo({ id: '2', createdAt: '2026-06-01T00:00:00.000Z' }),
        makeTodo({ id: '1', createdAt: '2026-01-01T00:00:00.000Z' }),
      ];
      const result = filterAndSort(todos, defaultFilter, { by: 'createdAt', order: 'asc' });
      expect(result[0].id).toBe('1');
      expect(result[1].id).toBe('2');
    });
  });

  describe('sort by priority', () => {
    it('sorts ascending (low → medium → high)', () => {
      const todos = [
        makeTodo({ id: '1', priority: 'high' }),
        makeTodo({ id: '2', priority: 'low' }),
        makeTodo({ id: '3', priority: 'medium' }),
      ];
      const result = filterAndSort(todos, defaultFilter, { by: 'priority', order: 'asc' });
      expect(result[0].priority).toBe('low');
      expect(result[1].priority).toBe('medium');
      expect(result[2].priority).toBe('high');
    });
  });

  describe('sort by dueDate', () => {
    it('sorts ascending by due date (earliest first)', () => {
      const todos = [
        makeTodo({ id: '1', dueDate: '2026-12-01' }),
        makeTodo({ id: '2', dueDate: '2026-06-01' }),
      ];
      const result = filterAndSort(todos, defaultFilter, { by: 'dueDate', order: 'asc' });
      expect(result[0].id).toBe('2');
      expect(result[1].id).toBe('1');
    });

    it('pushes null due dates to the end on ascending', () => {
      const todos = [
        makeTodo({ id: '1', dueDate: null }),
        makeTodo({ id: '2', dueDate: '2026-06-01' }),
      ];
      const result = filterAndSort(todos, defaultFilter, { by: 'dueDate', order: 'asc' });
      expect(result[0].id).toBe('2');
    });
  });

  describe('combined filter and sort', () => {
    it('filters then sorts', () => {
      const todos = [
        makeTodo({ id: '1', text: 'A task', completed: false, priority: 'low', createdAt: '2026-01-01T00:00:00.000Z' }),
        makeTodo({ id: '2', text: 'B task', completed: true, priority: 'high', createdAt: '2026-06-01T00:00:00.000Z' }),
        makeTodo({ id: '3', text: 'C task', completed: false, priority: 'high', createdAt: '2026-03-01T00:00:00.000Z' }),
      ];
      const result = filterAndSort(
        todos,
        { ...defaultFilter, status: 'active' },
        { by: 'createdAt', order: 'desc' }
      );
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('3'); // newer active
      expect(result[1].id).toBe('1'); // older active
    });
  });

  it('returns empty array for empty input', () => {
    expect(filterAndSort([], defaultFilter, defaultSort)).toEqual([]);
  });
});

describe('getUniqueTags', () => {
  it('returns sorted unique tags from all todos', () => {
    const todos = [
      { tags: ['work', 'urgent'] },
      { tags: ['personal', 'work'] },
      { tags: [] },
    ];
    expect(getUniqueTags(todos)).toEqual(['personal', 'urgent', 'work']);
  });

  it('returns empty array when no tags exist', () => {
    const todos = [{ tags: [] }, { tags: [] }];
    expect(getUniqueTags(todos)).toEqual([]);
  });
});
```

- [ ] **Step 3: 运行测试，验证失败**

```bash
pnpm vitest run
```

Expected: FAIL — `filterAndSort` 未定义，或模块不存在

- [ ] **Step 4: 实现 filterAndSort**

```typescript
// src/utils/filterSort.ts

import type { Todo, TodoFilter, TodoSort } from '../types/todo';

const PRIORITY_ORDER: Record<string, number> = {
  low: 1,
  medium: 2,
  high: 3,
};

export function filterAndSort(todos: Todo[], filter: TodoFilter, sort: TodoSort): Todo[] {
  let result = [...todos];

  // Filter by status
  if (filter.status === 'active') {
    result = result.filter((t) => !t.completed);
  } else if (filter.status === 'completed') {
    result = result.filter((t) => t.completed);
  }

  // Filter by priority
  if (filter.priority !== 'all') {
    result = result.filter((t) => t.priority === filter.priority);
  }

  // Filter by tag
  if (filter.tag) {
    result = result.filter((t) => t.tags.includes(filter.tag));
  }

  // Filter by search (case insensitive match on text)
  if (filter.search.trim()) {
    const s = filter.search.toLowerCase();
    result = result.filter((t) => t.text.toLowerCase().includes(s));
  }

  // Sort
  result.sort((a, b) => {
    let cmp = 0;

    switch (sort.by) {
      case 'createdAt':
        cmp = a.createdAt.localeCompare(b.createdAt);
        break;
      case 'priority':
        cmp = (PRIORITY_ORDER[a.priority] || 0) - (PRIORITY_ORDER[b.priority] || 0);
        break;
      case 'dueDate':
        if (!a.dueDate && !b.dueDate) {
          cmp = 0;
        } else if (!a.dueDate) {
          cmp = 1;
        } else if (!b.dueDate) {
          cmp = -1;
        } else {
          cmp = a.dueDate.localeCompare(b.dueDate);
        }
        break;
    }

    return sort.order === 'asc' ? cmp : -cmp;
  });

  return result;
}

/**
 * Collect unique tags from all todos, sorted alphabetically.
 * Used by filter dropdown and TodoList.
 */
export function getUniqueTags(todos: { tags: string[] }[]): string[] {
  const set = new Set<string>();
  for (const todo of todos) {
    for (const tag of todo.tags) {
      set.add(tag);
    }
  }
  return Array.from(set).sort();
}
```

- [ ] **Step 5: 运行测试，验证通过**

```bash
pnpm vitest run
```

Expected: PASS — 所有 filterSort 测试通过

- [ ] **Step 6: Commit**

```bash
git add src/utils/filterSort.ts src/utils/__tests__/filterSort.test.ts vite.config.ts
git commit -m "feat: add filterAndSort utility with tests"
```

---

### Task 4: useLocalStorage Hook

**Files:**
- Create: `src/hooks/useLocalStorage.ts`

- [ ] **Step 1: 创建 hook**

```typescript
// src/hooks/useLocalStorage.ts

/**
 * Read a value from localStorage with a fallback.
 * Returns the parsed value, or fallback if the key doesn't exist or JSON is invalid.
 */
export function readFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Write a value to localStorage as JSON.
 * Silently ignores errors (e.g., quota exceeded, private browsing restrictions).
 */
export function writeToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage full, unavailable, or in private browsing
  }
}
```

- [ ] **Step 2: 验证编译**

```bash
pnpm tsc --noEmit
```

Expected: 无错误

- [ ] **Step 3: Commit**

```bash
git add src/hooks/useLocalStorage.ts
git commit -m "feat: add localStorage read/write utility hooks"
```

---

### Task 5: TodoContext（Reducer + Context + Provider）

**Files:**
- Create: `src/context/TodoContext.tsx`
- Create: `src/context/__tests__/todoReducer.test.ts`

- [ ] **Step 1: 创建测试目录**

```bash
mkdir -p src/context/__tests__
```

- [ ] **Step 2: 编写 Reducer 测试（先写，保证失败）**

```typescript
// src/context/__tests__/todoReducer.test.ts

import { describe, it, expect } from 'vitest';
import { todoReducer } from '../TodoContext';
import type { TodoState, TodoAction } from '../../types/todo';

const defaultState: TodoState = {
  todos: [],
  filter: {
    status: 'all',
    priority: 'all',
    tag: null,
    search: '',
  },
  sort: {
    by: 'createdAt',
    order: 'desc',
  },
};

describe('todoReducer', () => {
  describe('ADD_TODO', () => {
    it('adds a new todo with generated id, completed=false, and createdAt', () => {
      const action: TodoAction = {
        type: 'ADD_TODO',
        payload: { text: 'Test', priority: 'medium', tags: ['work'], dueDate: null },
      };
      const newState = todoReducer(defaultState, action);
      expect(newState.todos).toHaveLength(1);
      expect(newState.todos[0].text).toBe('Test');
      expect(newState.todos[0].completed).toBe(false);
      expect(newState.todos[0].id).toBeTruthy();
      expect(newState.todos[0].createdAt).toBeTruthy();
    });

    it('adds new todo at the beginning of the array', () => {
      const existingState: TodoState = {
        ...defaultState,
        todos: [
          { id: '1', text: 'Existing', completed: false, priority: 'low', tags: [], dueDate: null, createdAt: '2026-01-01T00:00:00.000Z' },
        ],
      };
      const action: TodoAction = {
        type: 'ADD_TODO',
        payload: { text: 'New', priority: 'high', tags: [], dueDate: null },
      };
      const newState = todoReducer(existingState, action);
      expect(newState.todos).toHaveLength(2);
      expect(newState.todos[0].text).toBe('New');
      expect(newState.todos[1].text).toBe('Existing');
    });
  });

  describe('TOGGLE_TODO', () => {
    it('toggles completed from false to true', () => {
      const state: TodoState = {
        ...defaultState,
        todos: [
          { id: '1', text: 'Task', completed: false, priority: 'medium', tags: [], dueDate: null, createdAt: '2026-01-01T00:00:00.000Z' },
        ],
      };
      const action: TodoAction = { type: 'TOGGLE_TODO', payload: { id: '1' } };
      const newState = todoReducer(state, action);
      expect(newState.todos[0].completed).toBe(true);
    });

    it('toggles completed from true to false', () => {
      const state: TodoState = {
        ...defaultState,
        todos: [
          { id: '1', text: 'Task', completed: true, priority: 'medium', tags: [], dueDate: null, createdAt: '2026-01-01T00:00:00.000Z' },
        ],
      };
      const action: TodoAction = { type: 'TOGGLE_TODO', payload: { id: '1' } };
      const newState = todoReducer(state, action);
      expect(newState.todos[0].completed).toBe(false);
    });

    it('does nothing if id does not exist', () => {
      const state: TodoState = {
        ...defaultState,
        todos: [
          { id: '1', text: 'Task', completed: false, priority: 'medium', tags: [], dueDate: null, createdAt: '2026-01-01T00:00:00.000Z' },
        ],
      };
      const action: TodoAction = { type: 'TOGGLE_TODO', payload: { id: 'nonexistent' } };
      const newState = todoReducer(state, action);
      expect(newState).toEqual(state);
    });
  });

  describe('DELETE_TODO', () => {
    it('removes the todo with the given id', () => {
      const state: TodoState = {
        ...defaultState,
        todos: [
          { id: '1', text: 'Task 1', completed: false, priority: 'medium', tags: [], dueDate: null, createdAt: '2026-01-01T00:00:00.000Z' },
          { id: '2', text: 'Task 2', completed: false, priority: 'medium', tags: [], dueDate: null, createdAt: '2026-01-01T00:00:00.000Z' },
        ],
      };
      const action: TodoAction = { type: 'DELETE_TODO', payload: { id: '1' } };
      const newState = todoReducer(state, action);
      expect(newState.todos).toHaveLength(1);
      expect(newState.todos[0].id).toBe('2');
    });
  });

  describe('EDIT_TODO', () => {
    it('updates the specified fields of a todo', () => {
      const state: TodoState = {
        ...defaultState,
        todos: [
          { id: '1', text: 'Old text', completed: false, priority: 'low', tags: ['old'], dueDate: null, createdAt: '2026-01-01T00:00:00.000Z' },
        ],
      };
      const action: TodoAction = {
        type: 'EDIT_TODO',
        payload: { id: '1', updates: { text: 'New text', priority: 'high' } },
      };
      const newState = todoReducer(state, action);
      expect(newState.todos[0].text).toBe('New text');
      expect(newState.todos[0].priority).toBe('high');
      expect(newState.todos[0].tags).toEqual(['old']); // unchanged
    });
  });

  describe('SET_FILTER', () => {
    it('updates filter fields partially', () => {
      const action: TodoAction = { type: 'SET_FILTER', payload: { status: 'active' } };
      const newState = todoReducer(defaultState, action);
      expect(newState.filter.status).toBe('active');
      expect(newState.filter.priority).toBe('all'); // unchanged
    });
  });

  describe('SET_SORT', () => {
    it('updates sort fields partially', () => {
      const action: TodoAction = { type: 'SET_SORT', payload: { by: 'priority' } };
      const newState = todoReducer(defaultState, action);
      expect(newState.sort.by).toBe('priority');
      expect(newState.sort.order).toBe('desc'); // unchanged
    });
  });
});
```

- [ ] **Step 3: 运行测试，验证失败**

```bash
pnpm vitest run
```

Expected: FAIL — `todoReducer` 未定义

- [ ] **Step 4: 实现 TodoContext**

```typescript
// src/context/TodoContext.tsx

import { createContext, useContext, useReducer, useEffect, type ReactNode, type Dispatch } from 'react';
import type { TodoState, TodoAction } from '../types/todo';
import { readFromStorage, writeToStorage } from '../hooks/useLocalStorage';

const STORAGE_KEY = 'todo-list-state';

export const defaultState: TodoState = {
  todos: [],
  filter: {
    status: 'all',
    priority: 'all',
    tag: null,
    search: '',
  },
  sort: {
    by: 'createdAt',
    order: 'desc',
  },
};

export function todoReducer(state: TodoState, action: TodoAction): TodoState {
  switch (action.type) {
    case 'ADD_TODO': {
      const todo = {
        id: crypto.randomUUID(),
        text: action.payload.text,
        completed: false,
        priority: action.payload.priority,
        tags: action.payload.tags,
        dueDate: action.payload.dueDate,
        createdAt: new Date().toISOString(),
      };
      return { ...state, todos: [todo, ...state.todos] };
    }

    case 'TOGGLE_TODO': {
      return {
        ...state,
        todos: state.todos.map((t) =>
          t.id === action.payload.id ? { ...t, completed: !t.completed } : t
        ),
      };
    }

    case 'DELETE_TODO': {
      return {
        ...state,
        todos: state.todos.filter((t) => t.id !== action.payload.id),
      };
    }

    case 'EDIT_TODO': {
      return {
        ...state,
        todos: state.todos.map((t) =>
          t.id === action.payload.id ? { ...t, ...action.payload.updates } : t
        ),
      };
    }

    case 'SET_FILTER': {
      return {
        ...state,
        filter: { ...state.filter, ...action.payload },
      };
    }

    case 'SET_SORT': {
      return {
        ...state,
        sort: { ...state.sort, ...action.payload },
      };
    }

    default:
      return state;
  }
}

interface TodoContextValue {
  state: TodoState;
  dispatch: Dispatch<TodoAction>;
}

const TodoContext = createContext<TodoContextValue | null>(null);

export function TodoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(
    todoReducer,
    STORAGE_KEY,
    () => readFromStorage<TodoState>(STORAGE_KEY, defaultState)
  );

  useEffect(() => {
    writeToStorage(STORAGE_KEY, state);
  }, [state]);

  return (
    <TodoContext.Provider value={{ state, dispatch }}>
      {children}
    </TodoContext.Provider>
  );
}

export function useTodo(): TodoContextValue {
  const ctx = useContext(TodoContext);
  if (!ctx) {
    throw new Error('useTodo must be used within a TodoProvider');
  }
  return ctx;
}
```

- [ ] **Step 5: 运行测试，验证通过**

```bash
pnpm vitest run
```

Expected: PASS — 所有 reducer 测试通过

- [ ] **Step 6: Commit**

```bash
git add src/context/TodoContext.tsx src/context/__tests__/todoReducer.test.ts
git commit -m "feat: add TodoContext with reducer, provider, and tests"
```

---

### Task 6: EmptyState 组件

**Files:**
- Create: `src/components/EmptyState.tsx`

- [ ] **Step 1: 创建组件**

```typescript
// src/components/EmptyState.tsx

import type { TodoFilter } from '../types/todo';

interface EmptyStateProps {
  filter: TodoFilter;
}

const defaultFilter: TodoFilter = {
  status: 'all',
  priority: 'all',
  tag: null,
  search: '',
};

/**
 * Shows contextual empty state based on active filters.
 * - No filters active + no todos = prompt to create first todo
 * - Filters active + no results = "no matching todos" message
 */
export function EmptyState({ filter }: EmptyStateProps) {
  const hasActiveFilters =
    filter.status !== 'all' ||
    filter.priority !== 'all' ||
    filter.tag !== null ||
    filter.search.trim() !== '';

  if (!hasActiveFilters) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-400">
        <svg className="w-16 h-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <p className="text-lg font-medium mb-1">还没有任务</p>
        <p className="text-sm">在上方输入框添加你的第一个 Todo</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-16 text-gray-400">
      <svg className="w-16 h-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <p className="text-lg font-medium mb-1">没有匹配的任务</p>
      <p className="text-sm">尝试调整筛选条件</p>
    </div>
  );
}
```

- [ ] **Step 2: 验证编译**

```bash
pnpm tsc --noEmit
```

Expected: 无错误

- [ ] **Step 3: Commit**

```bash
git add src/components/EmptyState.tsx
git commit -m "feat: add EmptyState component"
```

---

### Task 7: TodoCard 组件

**Files:**
- Create: `src/components/TodoCard.tsx`

- [ ] **Step 1: 创建组件**

```typescript
// src/components/TodoCard.tsx

import { useState } from 'react';
import type { Todo, Priority } from '../types/todo';

interface TodoCardProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (id: string, updates: Partial<Pick<Todo, 'text' | 'priority' | 'tags' | 'dueDate'>>) => void;
}

const PRIORITY_LABELS: Record<Priority, string> = {
  high: '高',
  medium: '中',
  low: '低',
};

const PRIORITY_COLORS: Record<Priority, string> = {
  high: 'bg-red-100 text-red-700 border-red-200',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  low: 'bg-green-100 text-green-700 border-green-200',
};

function isOverdue(dueDate: string | null): boolean {
  if (!dueDate) return false;
  return new Date(dueDate) < new Date(new Date().toDateString());
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
}

function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}天前`;
  return formatDate(iso);
}

export function TodoCard({ todo, onToggle, onDelete, onEdit }: TodoCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);
  const [editPriority, setEditPriority] = useState<Priority>(todo.priority);
  const [editTags, setEditTags] = useState(todo.tags.join(', '));
  const [editDueDate, setEditDueDate] = useState(todo.dueDate || '');

  const handleSave = () => {
    const trimmedText = editText.trim();
    if (!trimmedText) return;
    onEdit(todo.id, {
      text: trimmedText,
      priority: editPriority,
      tags: editTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      dueDate: editDueDate || null,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditText(todo.text);
    setEditPriority(todo.priority);
    setEditTags(todo.tags.join(', '));
    setEditDueDate(todo.dueDate || '');
    setIsEditing(false);
  };

  const overdue = isOverdue(todo.dueDate);

  return (
    <div
      className={`bg-white rounded-lg shadow-sm border p-4 transition-opacity ${
        todo.completed ? 'opacity-60' : 'border-gray-200'
      } ${overdue && !todo.completed ? 'border-l-4 border-l-red-400' : ''}`}
    >
      {isEditing ? (
        /* ─── Editing Mode ─── */
        <div className="space-y-3">
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder="任务内容"
            autoFocus
          />

          <div className="flex gap-4 flex-wrap">
            <label className="flex items-center gap-2 text-sm text-gray-600">
              优先级:
              <select
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value as Priority)}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value="high">高</option>
                <option value="medium">中</option>
                <option value="low">低</option>
              </select>
            </label>

            <label className="flex items-center gap-2 text-sm text-gray-600">
              标签:
              <input
                type="text"
                value={editTags}
                onChange={(e) => setEditTags(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm w-40"
                placeholder="逗号分隔"
              />
            </label>

            <label className="flex items-center gap-2 text-sm text-gray-600">
              截止:
              <input
                type="date"
                value={editDueDate}
                onChange={(e) => setEditDueDate(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-sm"
              />
            </label>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
            >
              保存
            </button>
            <button
              onClick={handleCancel}
              className="px-3 py-1.5 text-sm bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      ) : (
        /* ─── View Mode ─── */
        <div>
          <div className="flex items-start gap-3">
            {/* Checkbox */}
            <button
              onClick={() => onToggle(todo.id)}
              className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${
                todo.completed
                  ? 'bg-green-500 border-green-500 text-white'
                  : 'border-gray-300 hover:border-green-400'
              }`}
              aria-label={todo.completed ? '标记未完成' : '标记完成'}
            >
              {todo.completed && (
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>

            <div className="flex-1 min-w-0">
              {/* Text */}
              <p
                className={`text-gray-800 break-words ${
                  todo.completed ? 'line-through text-gray-400' : ''
                }`}
              >
                {todo.text}
              </p>

              {/* Meta row */}
              <div className="flex flex-wrap items-center gap-2 mt-2">
                {/* Priority badge */}
                <span
                  className={`text-xs px-2 py-0.5 rounded-full border ${PRIORITY_COLORS[todo.priority]}`}
                >
                  {PRIORITY_LABELS[todo.priority]}
                </span>

                {/* Tags */}
                {todo.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-100"
                  >
                    {tag}
                  </span>
                ))}

                {/* Due date */}
                {todo.dueDate && (
                  <span
                    className={`text-xs ${
                      overdue && !todo.completed ? 'text-red-500 font-semibold' : 'text-gray-500'
                    }`}
                  >
                    {overdue && !todo.completed ? '⚠ ' : ''}
                    截止: {formatDate(todo.dueDate)}
                  </span>
                )}

                {/* Created time */}
                <span className="text-xs text-gray-400 ml-auto">
                  {formatRelative(todo.createdAt)}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                onClick={() => setIsEditing(true)}
                className="p-1 text-gray-400 hover:text-blue-500 transition-colors"
                aria-label="编辑"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
              <button
                onClick={() => onDelete(todo.id)}
                className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                aria-label="删除"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: 验证编译**

```bash
pnpm tsc --noEmit
```

Expected: 无错误

- [ ] **Step 3: Commit**

```bash
git add src/components/TodoCard.tsx
git commit -m "feat: add TodoCard component with view/edit modes"
```

---

### Task 8: TodoInput 组件

**Files:**
- Create: `src/components/TodoInput.tsx`

- [ ] **Step 1: 创建组件**

```typescript
// src/components/TodoInput.tsx

import { useState, type FormEvent } from 'react';
import type { Priority } from '../types/todo';

interface TodoInputProps {
  onAdd: (data: { text: string; priority: Priority; tags: string[]; dueDate: string | null }) => void;
}

export function TodoInput({ onAdd }: TodoInputProps) {
  const [text, setText] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [priority, setPriority] = useState<Priority>('medium');
  const [tags, setTags] = useState('');
  const [dueDate, setDueDate] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedText = text.trim();
    if (!trimmedText) return;

    onAdd({
      text: trimmedText,
      priority,
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      dueDate: dueDate || null,
    });

    // Reset form
    setText('');
    setPriority('medium');
    setTags('');
    setDueDate('');
    setIsExpanded(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="添加新任务..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          autoFocus
        />
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className={`px-3 py-2 text-sm border rounded-md transition-colors ${
            isExpanded
              ? 'bg-blue-50 border-blue-300 text-blue-600'
              : 'border-gray-300 text-gray-500 hover:bg-gray-50'
          }`}
          aria-label="展开更多选项"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d={isExpanded ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'} />
          </svg>
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors font-medium"
        >
          添加
        </button>
      </div>

      {isExpanded && (
        <div className="flex gap-4 mt-3 flex-wrap">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            优先级:
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="border border-gray-300 rounded px-2 py-1 text-sm"
            >
              <option value="high">高</option>
              <option value="medium">中</option>
              <option value="low">低</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-sm text-gray-600">
            标签:
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="border border-gray-300 rounded px-2 py-1 text-sm w-40"
              placeholder="work, personal"
            />
          </label>

          <label className="flex items-center gap-2 text-sm text-gray-600">
            截止日期:
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="border border-gray-300 rounded px-2 py-1 text-sm"
            />
          </label>
        </div>
      )}
    </form>
  );
}
```

- [ ] **Step 2: 验证编译**

```bash
pnpm tsc --noEmit
```

Expected: 无错误

- [ ] **Step 3: Commit**

```bash
git add src/components/TodoInput.tsx
git commit -m "feat: add TodoInput component with expandable options"
```

---

### Task 9: TodoFilter 组件

**Files:**
- Create: `src/components/TodoFilter.tsx`

- [ ] **Step 1: 创建组件**

```typescript
// src/components/TodoFilter.tsx

import type { TodoFilter, TodoSort, FilterStatus, Priority, SortBy, SortOrder } from '../types/todo';

interface TodoFilterProps {
  filter: TodoFilter;
  sort: TodoSort;
  allTags: string[];
  onSetFilter: (payload: Partial<TodoFilter>) => void;
  onSetSort: (payload: Partial<TodoSort>) => void;
}

const STATUS_OPTIONS: { value: FilterStatus; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '未完成' },
  { value: 'completed', label: '已完成' },
];

const PRIORITY_OPTIONS: { value: 'all' | Priority; label: string }[] = [
  { value: 'all', label: '全部优先级' },
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' },
];

const SORT_BY_OPTIONS: { value: SortBy; label: string }[] = [
  { value: 'createdAt', label: '创建时间' },
  { value: 'priority', label: '优先级' },
  { value: 'dueDate', label: '截止日期' },
];

export function TodoFilter({ filter, sort, allTags, onSetFilter, onSetSort }: TodoFilterProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4 space-y-3">
      {/* Status tabs */}
      <div className="flex gap-1">
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onSetFilter({ status: opt.value })}
            className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
              filter.status === opt.value
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap items-center">
        {/* Search */}
        <input
          type="text"
          value={filter.search}
          onChange={(e) => onSetFilter({ search: e.target.value })}
          placeholder="搜索任务..."
          className="flex-1 min-w-[150px] px-3 py-1.5 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        {/* Priority filter */}
        <select
          value={filter.priority}
          onChange={(e) => onSetFilter({ priority: e.target.value as TodoFilter['priority'] })}
          className="px-2 py-1.5 text-sm border border-gray-300 rounded-md"
        >
          {PRIORITY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Tag filter */}
        {allTags.length > 0 && (
          <select
            value={filter.tag || ''}
            onChange={(e) => onSetFilter({ tag: e.target.value || null })}
            className="px-2 py-1.5 text-sm border border-gray-300 rounded-md"
          >
            <option value="">全部标签</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        )}

        {/* Sort by */}
        <select
          value={sort.by}
          onChange={(e) => onSetSort({ by: e.target.value as SortBy })}
          className="px-2 py-1.5 text-sm border border-gray-300 rounded-md"
        >
          {SORT_BY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* Sort order toggle */}
        <button
          onClick={() => onSetSort({ order: sort.order === 'asc' ? 'desc' : 'asc' })}
          className="px-2 py-1.5 text-sm border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          aria-label={sort.order === 'asc' ? '升序' : '降序'}
        >
          {sort.order === 'asc' ? '↑ 升序' : '↓ 降序'}
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: 验证编译**

```bash
pnpm tsc --noEmit
```

Expected: 无错误

- [ ] **Step 3: Commit**

```bash
git add src/components/TodoFilter.tsx
git commit -m "feat: add TodoFilter component with status/priority/tag/search/sort"
```

---

### Task 10: TodoList 组件

**Files:**
- Create: `src/components/TodoList.tsx`

- [ ] **Step 1: 创建组件**

```typescript
// src/components/TodoList.tsx

import { useTodo } from '../context/TodoContext';
import { filterAndSort } from '../utils/filterSort';
import { TodoCard } from './TodoCard';
import { EmptyState } from './EmptyState';

export function TodoList() {
  const { state, dispatch } = useTodo();
  const filteredTodos = filterAndSort(state.todos, state.filter, state.sort);

  return (
    <div className="space-y-3">
      {filteredTodos.length === 0 ? (
        <EmptyState filter={state.filter} />
      ) : (
        filteredTodos.map((todo) => (
          <TodoCard
            key={todo.id}
            todo={todo}
            onToggle={(id) => dispatch({ type: 'TOGGLE_TODO', payload: { id } })}
            onDelete={(id) => dispatch({ type: 'DELETE_TODO', payload: { id } })}
            onEdit={(id, updates) =>
              dispatch({ type: 'EDIT_TODO', payload: { id, updates } })
            }
          />
        ))
      )}
    </div>
  );
}
```

- [ ] **Step 2: 验证编译**

```bash
pnpm tsc --noEmit
```

Expected: 无错误

- [ ] **Step 3: Commit**

```bash
git add src/components/TodoList.tsx
git commit -m "feat: add TodoList component with filtering, sorting, and empty state"
```

---

### Task 11: App.tsx、main.tsx、index.html 集成

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/main.tsx`
- Modify: `index.html`

- [ ] **Step 1: 修改 App.tsx**

```typescript
// src/App.tsx

import { TodoProvider } from './context/TodoContext';
import { TodoInput } from './components/TodoInput';
import { TodoFilter } from './components/TodoFilter';
import { TodoList } from './components/TodoList';
import { useTodo } from './context/TodoContext';
import { getUniqueTags } from './utils/filterSort';
import type { Priority } from './types/todo';

function TodoFilterWrapper() {
  const { state, dispatch } = useTodo();
  return (
    <TodoFilter
      filter={state.filter}
      sort={state.sort}
      allTags={getUniqueTags(state.todos)}
      onSetFilter={(payload) => dispatch({ type: 'SET_FILTER', payload })}
      onSetSort={(payload) => dispatch({ type: 'SET_SORT', payload })}
    />
  );
}

function TodoInputWrapper() {
  const { dispatch } = useTodo();
  return (
    <TodoInput
      onAdd={(data: { text: string; priority: Priority; tags: string[]; dueDate: string | null }) =>
        dispatch({ type: 'ADD_TODO', payload: data })
      }
    />
  );
}

function App() {
  return (
    <TodoProvider>
      <div className="min-h-screen bg-gray-100">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-center text-gray-800 mb-6">
            Todo List
          </h1>
          <TodoInputWrapper />
          <TodoFilterWrapper />
          <TodoList />
        </div>
      </div>
    </TodoProvider>
  );
}

export default App;
```

- [ ] **Step 2: 验证 main.tsx 正确**

Read `src/main.tsx` and ensure it looks like:

```typescript
// src/main.tsx

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

如果已有不同内容，替换为上述代码。

- [ ] **Step 3: 验证 index.html**

Read `index.html` and ensure it has a `<div id="root">` and references `/src/main.tsx`. The Vite scaffold should already have this. If not:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Todo List</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 4: 验证编译**

```bash
pnpm tsc --noEmit
```

Expected: 无错误

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/main.tsx index.html
git commit -m "feat: wire up App with TodoProvider, components, and layout"
```

---

### Task 12: 最终验证

- [ ] **Step 1: 运行单元测试**

```bash
pnpm vitest run
```

Expected: 所有测试 PASS

- [ ] **Step 2: 构建生产版本**

```bash
pnpm vite build
```

Expected: 构建成功，无错误

- [ ] **Step 3: 启动开发服务器检查**

```bash
pnpm vite --open
```

Expected: 浏览器打开，应用正常运行。手动验证：
- 添加 Todo（含优先级、标签、截止日期）
- 标记完成/取消完成
- 编辑 Todo（修改所有字段）
- 删除 Todo
- 按状态筛选
- 按优先级筛选
- 按标签筛选
- 搜索
- 切换排序
- 刷新页面后数据保留（localStorage）

- [ ] **Step 4: 最终 commit**

```bash
git add -A
git commit -m "feat: complete Todo List application"
```

---

## Self-Review

**1. Spec coverage:**
- ✅ Todo 数据结构 (id, text, completed, priority, tags, dueDate, createdAt) — Task 2 (types)
- ✅ Reducer State (todos, filter, sort) — Task 5 (TodoContext)
- ✅ Reducer Actions (ADD, TOGGLE, DELETE, EDIT, SET_FILTER, SET_SORT) — Task 5
- ✅ useLocalStorage — Task 4
- ✅ TodoInput (默认 + 展开模式, 优先级/标签/日期, 空值校验) — Task 8
- ✅ TodoFilter (状态Tab, 优先级下拉, 标签下拉, 搜索, 排序) — Task 9
- ✅ TodoCard (收起/展开, 完成样式, 逾期红色, 相对时间) — Task 7
- ✅ TodoList (筛选排序渲染, 空列表→EmptyState) — Task 10
- ✅ EmptyState (无筛选提示 vs 有筛选提示) — Task 6
- ✅ 持久化 — Task 5 (Provider useEffect writes to localStorage)
- ✅ 响应式 — max-w-2xl + flex-wrap 布局
- ✅ TypeScript 类型安全 — 所有文件有完整类型标注
- ✅ 错误处理 — localStorage 损坏时回退默认值 (Task 4)

**2. Placeholder scan:** 无 TBD、TODO 或占位符

**3. Type consistency:** Todo, TodoFilter, TodoSort, TodoAction 类型在所有文件中一致使用

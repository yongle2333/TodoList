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

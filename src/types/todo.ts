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

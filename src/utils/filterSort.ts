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

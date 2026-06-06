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
      expect(result[0].id).toBe('3');
      expect(result[1].id).toBe('1');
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

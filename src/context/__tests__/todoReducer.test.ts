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

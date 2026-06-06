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

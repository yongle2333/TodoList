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

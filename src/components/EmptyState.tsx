import type { TodoFilter } from '../types/todo';

interface EmptyStateProps {
  filter: TodoFilter;
}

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

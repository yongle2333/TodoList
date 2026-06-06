import type { TodoFilter, TodoSort, FilterStatus, Priority, SortBy } from '../types/todo';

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

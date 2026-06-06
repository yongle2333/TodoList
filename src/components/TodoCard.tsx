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
        /* Editing Mode */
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
        /* View Mode */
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

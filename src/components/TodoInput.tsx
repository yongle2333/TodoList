import { useState, type FormEvent } from 'react';
import type { Priority } from '../types/todo';

interface TodoInputProps {
  onAdd: (data: { text: string; priority: Priority; tags: string[]; dueDate: string | null }) => void;
}

export function TodoInput({ onAdd }: TodoInputProps) {
  const [text, setText] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [priority, setPriority] = useState<Priority>('medium');
  const [tags, setTags] = useState('');
  const [dueDate, setDueDate] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedText = text.trim();
    if (!trimmedText) return;

    onAdd({
      text: trimmedText,
      priority,
      tags: tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      dueDate: dueDate || null,
    });

    // Reset form
    setText('');
    setPriority('medium');
    setTags('');
    setDueDate('');
    setIsExpanded(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="添加新任务..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          autoFocus
        />
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className={`px-3 py-2 text-sm border rounded-md transition-colors ${
            isExpanded
              ? 'bg-blue-50 border-blue-300 text-blue-600'
              : 'border-gray-300 text-gray-500 hover:bg-gray-50'
          }`}
          aria-label="展开更多选项"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d={isExpanded ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'} />
          </svg>
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors font-medium"
        >
          添加
        </button>
      </div>

      {isExpanded && (
        <div className="flex gap-4 mt-3 flex-wrap">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            优先级:
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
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
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className="border border-gray-300 rounded px-2 py-1 text-sm w-40"
              placeholder="work, personal"
            />
          </label>

          <label className="flex items-center gap-2 text-sm text-gray-600">
            截止日期:
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="border border-gray-300 rounded px-2 py-1 text-sm"
            />
          </label>
        </div>
      )}
    </form>
  );
}

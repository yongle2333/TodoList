# Todo List 应用 — 设计规格

**日期:** 2026-06-06
**状态:** 待审核

---

## 1. 概述

一个前端 Todo List 应用，使用 React + TypeScript 构建，支持添加、删除、标记完成任务，数据持久化到 localStorage。采用卡片式 UI，支持优先级、标签、截止日期等丰富字段，提供完整筛选排序功能。

---

## 2. 技术栈

| 层面 | 选型 |
|------|------|
| 框架 | React 19 + TypeScript 5 |
| 构建 | Vite |
| 样式 | Tailwind CSS v4 |
| 状态管理 | React Context + useReducer |
| 持久化 | 自定义 useLocalStorage hook，基于 useEffect 同步 |
| 包管理 | pnpm |

---

## 3. 数据结构

### 3.1 Todo 条目

```typescript
interface Todo {
  id: string;           // crypto.randomUUID()
  text: string;          // 任务内容
  completed: boolean;    // 完成状态
  priority: 'high' | 'medium' | 'low';
  tags: string[];        // 标签列表
  dueDate: string | null; // ISO 日期字符串，可选
  createdAt: string;     // ISO 时间戳
}
```

### 3.2 Reducer State

```typescript
interface TodoState {
  todos: Todo[];
  filter: {
    status: 'all' | 'active' | 'completed';
    priority: 'all' | 'high' | 'medium' | 'low';
    tag: string | null;
    search: string;
  };
  sort: {
    by: 'createdAt' | 'priority' | 'dueDate';
    order: 'asc' | 'desc';
  };
}
```

### 3.3 Reducer Actions

```typescript
type TodoAction =
  | { type: 'ADD_TODO'; payload: Omit<Todo, 'id' | 'createdAt' | 'completed'> }
  | { type: 'TOGGLE_TODO'; payload: { id: string } }
  | { type: 'DELETE_TODO'; payload: { id: string } }
  | { type: 'EDIT_TODO'; payload: { id: string; updates: Partial<Todo> } }
  | { type: 'SET_FILTER'; payload: Partial<TodoState['filter']> }
  | { type: 'SET_SORT'; payload: Partial<TodoState['sort']> };
```

---

## 4. 项目结构

```
src/
├── types/
│   └── todo.ts              # 所有 TS 类型定义
├── context/
│   └── TodoContext.tsx       # Context + Provider + useReducer
├── hooks/
│   └── useLocalStorage.ts   # 泛型 localStorage hook
├── components/
│   ├── TodoInput.tsx         # 添加表单
│   ├── TodoCard.tsx          # 单张卡片（展开/收起编辑）
│   ├── TodoList.tsx          # 筛选后的卡片列表
│   ├── TodoFilter.tsx        # 筛选排序工具栏
│   └── EmptyState.tsx        # 空列表提示
├── App.tsx
├── main.tsx
└── index.css                 # Tailwind 入口
```

---

## 5. 组件规格

### 5.1 TodoInput

- **位置:** 页面顶部，始终可见
- **默认模式:** 单行输入框 + "添加"按钮
- **展开模式:** 点击展开按钮后显示优先级选择（高/中/低）、标签输入（逗号分隔）、截止日期选择器
- **行为:** 提交后清空表单，添加新 Todo 到列表顶部
- **校验:** text 不能为空

### 5.2 TodoFilter

- **状态 Tab:** 全部 / 未完成 / 已完成，三个按钮切换
- **优先级过滤:** 下拉选择，默认"全部优先级"
- **标签过滤:** 从已有 Todo 中提取所有标签，下拉选择
- **搜索框:** 实时过滤，匹配 text 内容
- **排序:** 按创建时间 / 优先级 / 截止日期排序，可切换升序降序

### 5.3 TodoCard

- **收起状态:** 显示勾选框、text、优先级徽章、标签列表、截止日期（过期红色）、创建时间、操作按钮（展开编辑、删除）
- **展开状态:** 可编辑 text、优先级、标签、截止日期，保存/取消按钮
- **完成状态:** 已完成的任务文字添加删除线，降低透明度

### 5.4 TodoList

- 渲染筛选排序后的 Todo 列表
- 列表为空时渲染 EmptyState

### 5.5 EmptyState

- 根据当前筛选条件显示不同提示：
  - 无筛选 + 无 Todo：引导用户添加第一个任务
  - 有筛选 + 无结果：提示"没有匹配的任务"

---

## 6. 数据流

```
TodoContext (useReducer)
  │
  ├── TodoInput  ──── dispatch('ADD_TODO') ──────┐
  │                                                │
  ├── TodoFilter ──── dispatch('SET_FILTER') ─────┤────► reducer(state, action) ──► newState
  │                    dispatch('SET_SORT') ───────┤           │
  │                                                │           ▼
  └── TodoList ──────                               │    useLocalStorage
       └── TodoCard ── dispatch('TOGGLE_TODO') ────┘      (state → localStorage)
                        dispatch('DELETE_TODO')
                        dispatch('EDIT_TODO')
```

三层分离：
1. **类型层** (`types/todo.ts`) — 纯类型，无运行时逻辑
2. **状态层** (`context/`, `hooks/`) — Reducer 集中所有业务逻辑，hook 负责持久化
3. **UI 层** (`components/`) — 只做展示 + dispatch action，不含业务逻辑

---

## 7. localStorage 持久化

- **Key:** `todo-list-state`
- **时机:** state 变化时通过 useEffect 写入
- **初始化:** Reducer 的初始状态先尝试从 localStorage 读取，读取失败则使用默认值
- **错误处理:** JSON 解析失败时回退到默认状态，不影响应用正常使用

---

## 8. 非功能需求

- 响应式设计：桌面端和移动端均可使用
- 类型安全：所有组件和函数有完整的 TypeScript 类型标注
- 无运行时错误：处理边界情况（空输入、损坏的 localStorage 数据等）

---

## 9. 不做的事情 (Out of Scope)

- 后端/API 集成
- 用户认证
- 多人协作
- 拖拽排序
- 数据导出/导入
- 动画/过渡效果（保持简洁）

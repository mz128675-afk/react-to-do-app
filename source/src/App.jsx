import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CATEGORIES,
  FILTERS,
  MAX_TITLE,
  PRIORITIES,
  SORTS,
  clearCompleted,
  createTask,
  deleteTask,
  editTask,
  filterTasks,
  formatDate,
  getStats,
  sanitiseTasks,
  sortTasks,
  toggleTask,
  validateTitle,
} from './todoLogic.js';
import { sampleTasks } from './sampleTasks.js';

const STORAGE_KEY = 'react-todo-app-tasks-v1';

function loadTasks() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) return sampleTasks();
    const clean = sanitiseTasks(JSON.parse(saved));
    return clean ?? sampleTasks();
  } catch {
    return sampleTasks();
  }
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Study');
  const [priority, setPriority] = useState('Medium');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('Newest first');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('Study');
  const [editPriority, setEditPriority] = useState('Medium');
  const [editError, setEditError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Storage can be unavailable (private mode); the app still works in memory.
    }
  }, [tasks]);

  const stats = useMemo(() => getStats(tasks), [tasks]);
  const visible = useMemo(
    () => sortTasks(filterTasks(tasks, filter, search), sort),
    [tasks, filter, search, sort],
  );
  const counts = useMemo(
    () => ({ All: stats.total, Active: stats.active, Done: stats.done }),
    [stats],
  );

  function handleAdd(event) {
    event.preventDefault();
    const result = validateTitle(title, tasks);
    if (!result.ok) {
      setError(result.error);
      inputRef.current?.focus();
      return;
    }
    const task = createTask({
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: result.title,
      category,
      priority,
      createdAt: Date.now(),
    });
    setTasks((prev) => [task, ...prev]);
    setTitle('');
    setError('');
    setFilter('All');
    setSearch('');
    inputRef.current?.focus();
  }

  function startEdit(task) {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditCategory(task.category);
    setEditPriority(task.priority);
    setEditError('');
    setConfirmDeleteId(null);
  }

  function saveEdit(task) {
    const result = validateTitle(editTitle, tasks, task.id);
    if (!result.ok) {
      setEditError(result.error);
      return;
    }
    setTasks((prev) =>
      editTask(prev, task.id, {
        title: result.title,
        category: editCategory,
        priority: editPriority,
      }),
    );
    setEditingId(null);
    setEditError('');
  }

  const emptyMessage =
    tasks.length === 0
      ? 'No tasks yet. Add your first task above.'
      : search.trim()
        ? `No tasks match “${search.trim()}”. Try a different search.`
        : filter === 'Active'
          ? 'All done — no active tasks left. Great work!'
          : filter === 'Done'
            ? 'No completed tasks yet. Tick a task to see it here.'
            : 'No tasks to show.';

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">Project #27 · React 19 + Vite</p>
        <h1>React To-Do App</h1>
        <p className="subtitle">
          Add, complete, edit and organise your daily tasks — saved in your browser.
        </p>
      </header>

      <main className="card">
        <section className="stats" aria-label="Task summary">
          <div className="stat">
            <strong>{stats.total}</strong>
            <span>Total</span>
          </div>
          <div className="stat">
            <strong>{stats.active}</strong>
            <span>Active</span>
          </div>
          <div className="stat">
            <strong>{stats.done}</strong>
            <span>Done</span>
          </div>
          <div className="stat">
            <strong>{stats.percent}%</strong>
            <span>Complete</span>
          </div>
        </section>

        <div
          className="progress"
          role="progressbar"
          aria-valuenow={stats.percent}
          aria-valuemin="0"
          aria-valuemax="100"
          aria-label={`${stats.percent}% of tasks complete`}
        >
          <div className="progress-fill" style={{ width: `${stats.percent}%` }} />
        </div>

        <form className="add-form" onSubmit={handleAdd} noValidate>
          <label className="field field-grow">
            <span>New task</span>
            <input
              ref={inputRef}
              type="text"
              value={title}
              maxLength={MAX_TITLE + 20}
              placeholder="e.g. Revise React hooks"
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              aria-invalid={Boolean(error)}
            />
          </label>
          <label className="field">
            <span>Category</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Priority</span>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </label>
          <button type="submit" className="btn btn-primary add-btn">Add task</button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
        <p className="hint">{title.trim().length}/{MAX_TITLE} characters · Press Enter to add</p>

        <section className="toolbar" aria-label="Filter, search and sort tasks">
          <div className="filters" role="group" aria-label="Filter tasks">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                className={filter === f ? 'filter active' : 'filter'}
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
              >
                {f} <span className="count">{counts[f]}</span>
              </button>
            ))}
          </div>
          <label className="field search-field">
            <span className="sr-only">Search tasks</span>
            <input
              type="search"
              value={search}
              placeholder="Search tasks…"
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <label className="field">
            <span className="sr-only">Sort tasks</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              {SORTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
        </section>

        {visible.length === 0 ? (
          <p className="empty">{emptyMessage}</p>
        ) : (
          <ul className="task-list">
            {visible.map((task) => (
              <li key={task.id} className={task.done ? 'task done' : 'task'}>
                {editingId === task.id ? (
                  <div className="edit-box">
                    <label className="field field-grow">
                      <span>Edit task</span>
                      <input
                        type="text"
                        value={editTitle}
                        autoFocus
                        onChange={(e) => setEditTitle(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit(task);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                      />
                    </label>
                    <label className="field">
                      <span>Category</span>
                      <select value={editCategory} onChange={(e) => setEditCategory(e.target.value)}>
                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </label>
                    <label className="field">
                      <span>Priority</span>
                      <select value={editPriority} onChange={(e) => setEditPriority(e.target.value)}>
                        {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                      </select>
                    </label>
                    <div className="edit-actions">
                      <button type="button" className="btn btn-primary" onClick={() => saveEdit(task)}>Save</button>
                      <button type="button" className="btn btn-ghost" onClick={() => setEditingId(null)}>Cancel</button>
                    </div>
                    {editError && <p className="error" role="alert">{editError}</p>}
                  </div>
                ) : (
                  <>
                    <label className="check-wrap">
                      <input
                        type="checkbox"
                        checked={task.done}
                        onChange={() => setTasks((prev) => toggleTask(prev, task.id))}
                        aria-label={`Mark “${task.title}” as ${task.done ? 'active' : 'done'}`}
                      />
                      <span className="checkmark" aria-hidden="true">{task.done ? '✓' : ''}</span>
                    </label>
                    <div className="task-main">
                      <p className="task-title">{task.title}</p>
                      <p className="task-meta">
                        <span className={`badge category-${task.category.toLowerCase()}`}>{task.category}</span>
                        <span className={`badge priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
                        <span className="date">Added {formatDate(task.createdAt)}</span>
                      </p>
                    </div>
                    {confirmDeleteId === task.id ? (
                      <div className="confirm-box">
                        <span>Delete this task?</span>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={() => {
                            setTasks((prev) => deleteTask(prev, task.id));
                            setConfirmDeleteId(null);
                          }}
                        >
                          Yes, delete
                        </button>
                        <button type="button" className="btn btn-ghost" onClick={() => setConfirmDeleteId(null)}>
                          Keep
                        </button>
                      </div>
                    ) : (
                      <div className="task-actions">
                        <button type="button" className="btn btn-ghost" onClick={() => startEdit(task)}>Edit</button>
                        <button type="button" className="btn btn-ghost danger-text" onClick={() => setConfirmDeleteId(task.id)}>Delete</button>
                      </div>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        )}

        <footer className="card-footer">
          <p>
            Showing {visible.length} of {stats.total} task{stats.total === 1 ? '' : 's'}
            {stats.active > 0 ? ` · ${stats.active} still to do` : stats.total > 0 ? ' · everything is done' : ''}
          </p>
          {stats.done > 0 &&
            (confirmClear ? (
              <span className="confirm-inline">
                Remove {stats.done} completed task{stats.done === 1 ? '' : 's'}?
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    setTasks((prev) => clearCompleted(prev));
                    setConfirmClear(false);
                  }}
                >
                  Yes, clear
                </button>
                <button type="button" className="btn btn-ghost" onClick={() => setConfirmClear(false)}>Keep</button>
              </span>
            ) : (
              <button type="button" className="btn btn-ghost" onClick={() => setConfirmClear(true)}>
                Clear completed ({stats.done})
              </button>
            ))}
        </footer>
      </main>

      <p className="footer-note">
        Built by Mirza Zubair · React hooks (useState, useEffect, useMemo) · Tasks are saved in localStorage
      </p>
    </div>
  );
}

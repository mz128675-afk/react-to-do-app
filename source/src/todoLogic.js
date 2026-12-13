// Pure logic for the React To-Do App — kept separate so it can be unit-tested with Node.
export const CATEGORIES = ['Study', 'Work', 'Personal', 'Other'];
export const PRIORITIES = ['High', 'Medium', 'Low'];
export const FILTERS = ['All', 'Active', 'Done'];
export const SORTS = ['Newest first', 'Oldest first', 'Priority first'];
export const MAX_TITLE = 120;

const PRIORITY_RANK = { High: 0, Medium: 1, Low: 2 };

export function validateTitle(rawTitle, tasks, excludeId = null) {
  const title = String(rawTitle ?? '').trim().replace(/\s+/g, ' ');
  if (!title) return { ok: false, error: 'Please write a task first.' };
  if (title.length < 3) return { ok: false, error: 'Task must be at least 3 characters long.' };
  if (title.length > MAX_TITLE) return { ok: false, error: `Task must be ${MAX_TITLE} characters or less.` };
  const duplicate = tasks.some(
    (t) => t.id !== excludeId && !t.done && t.title.toLowerCase() === title.toLowerCase(),
  );
  if (duplicate) return { ok: false, error: 'This task is already in your active list.' };
  return { ok: true, title };
}

export function normaliseCategory(value) {
  return CATEGORIES.includes(value) ? value : 'Other';
}
export function normalisePriority(value) {
  return PRIORITIES.includes(value) ? value : 'Medium';
}

export function createTask({ id, title, category, priority, createdAt }) {
  return {
    id,
    title: String(title).trim().replace(/\s+/g, ' '),
    category: normaliseCategory(category),
    priority: normalisePriority(priority),
    done: false,
    createdAt,
  };
}

export function toggleTask(tasks, id) {
  return tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}
export function deleteTask(tasks, id) {
  return tasks.filter((t) => t.id !== id);
}
export function clearCompleted(tasks) {
  return tasks.filter((t) => !t.done);
}
export function editTask(tasks, id, changes) {
  return tasks.map((t) =>
    t.id === id
      ? {
          ...t,
          title: String(changes.title).trim().replace(/\s+/g, ' '),
          category: normaliseCategory(changes.category),
          priority: normalisePriority(changes.priority),
        }
      : t,
  );
}

export function filterTasks(tasks, filter, search) {
  const q = String(search ?? '').trim().toLowerCase();
  return tasks.filter((t) => {
    if (filter === 'Active' && t.done) return false;
    if (filter === 'Done' && !t.done) return false;
    if (q && !`${t.title} ${t.category} ${t.priority}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

export function sortTasks(tasks, sort) {
  const copy = [...tasks];
  if (sort === 'Oldest first') copy.sort((a, b) => a.createdAt - b.createdAt);
  else if (sort === 'Priority first') {
    copy.sort(
      (a, b) =>
        Number(a.done) - Number(b.done) ||
        PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] ||
        b.createdAt - a.createdAt,
    );
  } else copy.sort((a, b) => b.createdAt - a.createdAt);
  return copy;
}

export function getStats(tasks) {
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  const active = total - done;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return { total, active, done, percent };
}

export function sanitiseTasks(value) {
  if (!Array.isArray(value)) return null;
  const seen = new Set();
  const clean = [];
  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const title = typeof item.title === 'string' ? item.title.trim() : '';
    if (!title || title.length > MAX_TITLE) continue;
    const id = typeof item.id === 'string' && item.id ? item.id : `task-${clean.length + 1}`;
    if (seen.has(id)) continue;
    seen.add(id);
    clean.push({
      id,
      title,
      category: normaliseCategory(item.category),
      priority: normalisePriority(item.priority),
      done: item.done === true,
      createdAt: Number.isFinite(item.createdAt) ? item.createdAt : 0,
    });
  }
  return clean;
}

export function formatDate(timestamp) {
  if (!Number.isFinite(timestamp) || timestamp <= 0) return '';
  return new Date(timestamp).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

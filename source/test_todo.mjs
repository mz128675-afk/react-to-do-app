// Logic tests for the React To-Do App. Run: node test_todo.mjs
import assert from 'node:assert/strict';
import {
  clearCompleted, createTask, deleteTask, editTask, filterTasks, getStats,
  sanitiseTasks, sortTasks, toggleTask, validateTitle,
} from './src/todoLogic.js';
import { sampleTasks } from './src/sampleTasks.js';

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`ok ${passed} - ${name}`);
}

const samples = sampleTasks(1_700_000_000_000);

check('sample data: 5 tasks, 3 active, 2 done, 40%', () => {
  assert.deepEqual(getStats(samples), { total: 5, active: 3, done: 2, percent: 40 });
});
check('sample titles are exact', () => {
  assert.deepEqual(samples.map((t) => t.title), [
    'Revise Python loops for MZ CodeLab Day 5',
    'Practice SQL joins questions',
    'Buy groceries for home',
    'Complete React To-Do App project',
    'Morning walk 20 minutes',
  ]);
});
check('empty title rejected', () => assert.equal(validateTitle('   ', samples).ok, false));
check('2-char title rejected', () => assert.equal(validateTitle('ab', samples).ok, false));
check('121-char title rejected', () => assert.equal(validateTitle('x'.repeat(121), samples).ok, false));
check('120-char title accepted', () => assert.equal(validateTitle('x'.repeat(120), samples).ok, true));
check('duplicate active title rejected (case-insensitive)', () =>
  assert.equal(validateTitle('practice sql joins questions', samples).ok, false));
check('duplicate of a DONE title is allowed', () =>
  assert.equal(validateTitle('Morning walk 20 minutes', samples).ok, true));
check('editing a task to its own title is allowed', () =>
  assert.equal(validateTitle(samples[0].title, samples, samples[0].id).ok, true));
check('extra spaces are collapsed', () =>
  assert.equal(validateTitle('  Revise   React   hooks ', []).title, 'Revise React hooks'));
check('createTask normalises bad category/priority', () => {
  const t = createTask({ id: 'x', title: ' Test task ', category: 'Nope', priority: 'Urgent', createdAt: 1 });
  assert.equal(t.category, 'Other');
  assert.equal(t.priority, 'Medium');
  assert.equal(t.done, false);
});
check('toggle flips done both ways without mutating original', () => {
  const next = toggleTask(samples, 'sample-1');
  assert.equal(next[0].done, true);
  assert.equal(samples[0].done, false);
  assert.equal(toggleTask(next, 'sample-1')[0].done, false);
});
check('delete removes only the chosen task', () => {
  const next = deleteTask(samples, 'sample-3');
  assert.equal(next.length, 4);
  assert.equal(next.some((t) => t.id === 'sample-3'), false);
});
check('clearCompleted keeps the 3 active tasks', () =>
  assert.equal(clearCompleted(samples).length, 3));
check('editTask changes title/category/priority, keeps done + date', () => {
  const next = editTask(samples, 'sample-4', { title: 'Ship the project', category: 'Study', priority: 'Low' });
  assert.equal(next[3].title, 'Ship the project');
  assert.equal(next[3].done, true);
  assert.equal(next[3].createdAt, samples[3].createdAt);
});
check('filter All returns everything', () => assert.equal(filterTasks(samples, 'All', '').length, 5));
check('filter Active returns 3', () => assert.equal(filterTasks(samples, 'Active', '').length, 3));
check('filter Done returns 2', () => assert.equal(filterTasks(samples, 'Done', '').length, 2));
check('search matches title case-insensitively', () =>
  assert.equal(filterTasks(samples, 'All', 'python').length, 1));
check('search matches category', () => assert.equal(filterTasks(samples, 'All', 'personal').length, 2));
check('search + filter combine', () => assert.equal(filterTasks(samples, 'Done', 'personal').length, 1));
check('search with no match returns empty', () =>
  assert.equal(filterTasks(samples, 'All', 'zzzz').length, 0));
check('sort newest first', () =>
  assert.equal(sortTasks(samples, 'Newest first')[0].id, 'sample-1'));
check('sort oldest first', () =>
  assert.equal(sortTasks(samples, 'Oldest first')[0].id, 'sample-5'));
check('sort priority first: active High before Medium, done last', () => {
  const order = sortTasks(samples, 'Priority first').map((t) => t.id);
  assert.deepEqual(order, ['sample-1', 'sample-2', 'sample-3', 'sample-4', 'sample-5']);
});
check('stats for empty list are all zero', () =>
  assert.deepEqual(getStats([]), { total: 0, active: 0, done: 0, percent: 0 }));
check('stats percent rounds (1 of 3 = 33%)', () => {
  const list = [samples[0], samples[1], samples[3]];
  assert.equal(getStats(list).percent, 33);
});
check('sanitise rejects non-array', () => assert.equal(sanitiseTasks('nope'), null));
check('sanitise drops broken entries and duplicate ids', () => {
  const clean = sanitiseTasks([
    { id: 'a', title: 'Good task', category: 'Study', priority: 'High', done: true, createdAt: 5 },
    { id: 'a', title: 'Duplicate id', category: 'Study', priority: 'Low', done: false, createdAt: 6 },
    { id: 'b', title: '', category: 'Study', priority: 'Low' },
    null,
    'junk',
    { title: 'No id task', category: 'Bad', priority: 'Bad', done: 'yes', createdAt: 'x' },
  ]);
  assert.equal(clean.length, 2);
  assert.equal(clean[1].category, 'Other');
  assert.equal(clean[1].priority, 'Medium');
  assert.equal(clean[1].done, false);
  assert.equal(clean[1].createdAt, 0);
});
check('sanitise round-trips sample tasks', () =>
  assert.deepEqual(sanitiseTasks(JSON.parse(JSON.stringify(samples))), samples));

console.log(`\nAll ${passed} checks passed.`);

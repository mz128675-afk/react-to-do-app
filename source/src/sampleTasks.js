// Sample tasks shown on the first run only (before anything is saved).
// createdAt values are fixed offsets from "now" so dates always look recent.
export function sampleTasks(now = Date.now()) {
  const hour = 60 * 60 * 1000;
  return [
    {
      id: 'sample-1',
      title: 'Revise Python loops for MZ CodeLab Day 5',
      category: 'Study',
      priority: 'High',
      done: false,
      createdAt: now - 2 * hour,
    },
    {
      id: 'sample-2',
      title: 'Practice SQL joins questions',
      category: 'Study',
      priority: 'Medium',
      done: false,
      createdAt: now - 5 * hour,
    },
    {
      id: 'sample-3',
      title: 'Buy groceries for home',
      category: 'Personal',
      priority: 'Medium',
      done: false,
      createdAt: now - 26 * hour,
    },
    {
      id: 'sample-4',
      title: 'Complete React To-Do App project',
      category: 'Work',
      priority: 'High',
      done: true,
      createdAt: now - 30 * hour,
    },
    {
      id: 'sample-5',
      title: 'Morning walk 20 minutes',
      category: 'Personal',
      priority: 'Low',
      done: true,
      createdAt: now - 50 * hour,
    },
  ];
}

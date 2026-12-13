# React To-Do App

A to-do list app built with **React 19 + Vite** — Project #27 in Mirza Zubair's GitHub portfolio.

## What it does

- **Add tasks** — title + category (Study / Work / Personal / Other) + priority (High / Medium / Low), with Enter-to-add
- **Complete tasks** — tick the checkbox; done tasks are struck through and counted
- **Edit tasks** — change title, category or priority inline (Enter saves, Esc cancels)
- **Delete tasks** — with an inline confirmation, so nothing is lost by accident
- **Filter** — All / Active / Done tabs, each with a live count
- **Live search** — matches title, category or priority as you type
- **Sort** — newest first, oldest first, or priority first (active High tasks on top, done tasks last)
- **Stats + progress bar** — total, active, done and % complete, always in sync
- **Clear completed** — removes all done tasks at once (with confirmation)
- **Saved in localStorage** — tasks survive a refresh; 5 sample tasks appear on the first run
  (3 active, 2 done — 40% complete)
- **Validation** — empty/short/over-120-character titles and duplicate active tasks are rejected
  with a clear message; corrupted saved data is cleaned up safely instead of crashing
- Clean, responsive navy/teal/orange design — works on desktop and mobile, keyboard friendly

## Tech used

- React 19 (hooks: `useState`, `useEffect`, `useMemo`, `useRef`)
- Vite
- Plain CSS (no framework)
- Browser `localStorage` for saving tasks
- Pure logic in `src/todoLogic.js`, unit-tested with Node (`node test_todo.mjs`)

## How to run

```bash
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

To build the production version:

```bash
npm run build
npm run preview
```

To run the logic tests:

```bash
node test_todo.mjs
```

## Files

- `src/App.jsx` — the whole app UI (add form, stats, filters, search, sort, task list, edit/delete)
- `src/todoLogic.js` — pure task logic: validation, add/toggle/edit/delete, filter, sort, stats, saved-data cleanup
- `src/sampleTasks.js` — the 5 sample tasks shown on first run
- `src/index.css` — all styling
- `src/main.jsx` — React entry point
- `test_todo.mjs` — Node logic tests

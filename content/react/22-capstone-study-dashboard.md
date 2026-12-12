---
title: "22. Capstone: Interactive Study Tracker App"
order: 22
readTime: "8 min"
level: "Advanced"
---

# Capstone: Interactive Study Tracker App

How do `useReducer`, split Context, custom hooks (`useLocalStorage` + `useDebounce`), derived filtering, and component tests snap together into one clean production-grade React app?

## The Mental Model: Layered Architecture Without Coupling

Great React apps separate **state rules** (pure reducer + split Context), **reusable side-effects** (custom hooks), **derived views** (computed during render), and **behavioral tests** (RTL + `userEvent`). Let's combine everything from Chapters 1–21 into an **Interactive Study Tracker** where learners add study topics, toggle completion, filter by status, and search without lag.

## Step 1: Reusable Hooks & Pure Reducer (`studyStore.jsx`)

```jsx
// studyStore.jsx
import { createContext, useContext, useEffect, useReducer, useState } from "react";

export function useDebounce(value, delay = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export function studyReducer(state, action) {
  switch (action.type) {
    case "ADDED":
      return [...state, { id: action.id, topic: action.topic, done: false }];
    case "TOGGLED":
      return state.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    case "DELETED":
      return state.filter((t) => t.id !== action.id);
    default:
      throw new Error(`Unhandled action: ${action.type}`);
  }
}

const StudyStateCtx = createContext(null);
const StudyDispatchCtx = createContext(null);

export function StudyProvider({ children, storageKey = "study-topics" }) {
  const [topics, dispatch] = useReducer(studyReducer, [], () => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(topics));
  }, [storageKey, topics]);

  return (
    <StudyStateCtx.Provider value={topics}>
      <StudyDispatchCtx.Provider value={dispatch}>
        {children}
      </StudyDispatchCtx.Provider>
    </StudyStateCtx.Provider>
  );
}

export const useStudyTopics = () => useContext(StudyStateCtx);
export const useStudyDispatch = () => useContext(StudyDispatchCtx);
```

## Step 2: Derived Filtering, Controlled Form & Accessible List (`StudyDashboard.jsx`)

Notice zero redundant `filteredTopics` state—everything is derived cleanly during render, and empty states are guarded safely without the `{count && ...}` zero bug.

```jsx
// StudyDashboard.jsx
import { useState } from "react";
import { useDebounce, useStudyDispatch, useStudyTopics } from "./studyStore";

export function StudyDashboard() {
  const topics = useStudyTopics();
  const dispatch = useStudyDispatch();
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all"); // "all" | "active" | "done"

  const debouncedQuery = useDebounce(query, 200);

  // Pure derived state — single source of truth
  const visibleTopics = topics.filter((item) => {
    const matchesFilter =
      filter === "all" || (filter === "done" ? item.done : !item.done);
    const matchesSearch = item.topic
      .toLowerCase()
      .includes(debouncedQuery.trim().toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const completedCount = topics.filter((t) => t.done).length;

  function handleAdd(e) {
    e.preventDefault();
    if (!draft.trim()) return;
    dispatch({ type: "ADDED", id: crypto.randomUUID(), topic: draft.trim() });
    setDraft("");
  }

  return (
    <main>
      <h1>Study Tracker ({completedCount}/{topics.length} done)</h1>
      <form onSubmit={handleAdd}>
        <label htmlFor="topic-input">New Topic</label>
        <input id="topic-input" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button type="submit">Add Topic</button>
      </form>

      <div>
        <input
          aria-label="Search topics"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search..."
        />
        <select aria-label="Filter status" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="done">Completed</option>
        </select>
      </div>

      {visibleTopics.length === 0 ? (
        <p>No matching study topics.</p>
      ) : (
        <ul>
          {visibleTopics.map((item) => (
            <li key={item.id}>
              <label>
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => dispatch({ type: "TOGGLED", id: item.id })}
                />
                {item.topic}
              </label>
              <button onClick={() => dispatch({ type: "DELETED", id: item.id })}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
```

## Step 3: Behavioral Test Suite (`StudyDashboard.test.jsx`)

```jsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { StudyProvider } from "./studyStore";
import { StudyDashboard } from "./StudyDashboard";

it("adds, toggles, and filters study topics", async () => {
  localStorage.clear();
  const user = userEvent.setup();
  render(<StudyProvider><StudyDashboard /></StudyProvider>);

  await user.type(screen.getByLabelText(/new topic/i), "Custom Hooks");
  await user.click(screen.getByRole("button", { name: /add topic/i }));

  expect(screen.getByText("Custom Hooks")).toBeInTheDocument();
  await user.click(screen.getByRole("checkbox"));
  expect(screen.getByText(/1\/1 done/i)).toBeInTheDocument();
});
```

## Watch Out: Testing With Stale `localStorage` Between Tests

Because `StudyProvider` persists to `localStorage`, state from test #1 will leak into test #2 unless you call `localStorage.clear()` inside `beforeEach` (or pass a unique `storageKey` per test). Keep side-effect boundaries clean in your test setup!

## Key Takeaways

- Combining `useReducer` with split `StateContext` and `DispatchContext` scales state transitions cleanly without prop drilling or wasted re-renders.
- Custom hooks (`useDebounce`) and pure derived filtering (`visibleTopics`) keep UI components concise and free of duplicate state.
- Behavioral tests with RTL and `userEvent` verify real user flows end-to-end while isolating `localStorage` between test runs.

## Related Chapters

- [useReducer for Complex State](/book/react/13-usereducer-complex-state)
- [Context API & Avoiding Prop Drilling](/book/react/14-context-api)
- [Testing React Components](/book/react/21-testing-react)

## Practice

1. Add an `"Edit"` mode to each topic row that dispatches an `"EDITED"` action with `id` and `topic` while staying keyboard-accessible.
2. Wrap `<StudyDashboard />` in an `<ErrorBoundary>` and add a `"Clear Completed"` button backed by a new reducer case.
3. Write two more RTL tests verifying `"Search topics"` filtering (using `findByText` or `waitFor` for the debounce) and topic deletion.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Add an `"EDITED"` case to `studyReducer` and track the currently edited row's `editingId` + `editDraft` locally in the row component:

```jsx
case "EDITED":
  return state.map((t) =>
    t.id === action.id ? { ...t, topic: action.topic } : t
  );
```

Render an accessible `<form>` with `<input aria-label="Edit topic" />` when editing so pressing `Enter` saves and dispatching `"EDITED"` updates the list cleanly.

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Add `"CLEAR_COMPLETED"` to `studyReducer` (`return state.filter((t) => !t.done);`), dispatch it from a `<button type="button">` in `<StudyDashboard />`, and render `<ErrorBoundary><StudyProvider><StudyDashboard /></StudyProvider></ErrorBoundary>` at the app root.

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Because `useDebounce` delays search updates by 200ms, use `waitFor` (or `vi.useFakeTimers()`) after typing into `"Search topics"`, and assert deleted topics disappear with `queryByText`:

```jsx
it("filters by search and deletes topics", async () => {
  localStorage.clear();
  const user = userEvent.setup();
  render(<StudyProvider><StudyDashboard /></StudyProvider>);

  await user.type(screen.getByLabelText(/new topic/i), "Reducers");
  await user.click(screen.getByRole("button", { name: /add topic/i }));
  await user.type(screen.getByLabelText(/new topic/i), "Portals");
  await user.click(screen.getByRole("button", { name: /add topic/i }));

  await user.type(screen.getByLabelText(/search topics/i), "Portal");
  await waitFor(() => {
    expect(screen.queryByText("Reducers")).toBeNull();
  });
  expect(screen.getByText("Portals")).toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: /delete/i }));
  expect(screen.queryByText("Portals")).toBeNull();
});
```

</details>

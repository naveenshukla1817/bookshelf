---
title: "17. Routing & Multi-Page Architecture"
order: 17
readTime: "5 min"
level: "Advanced"
---

# Routing & Multi-Page Architecture

Why does clicking a plain `<a href="/settings">` tag wipe out your React state and flash a white screen—and how do client-side routers swap views instantaneously?

## The Mental Model: URLs Are State Too

A traditional `<a href>` asks the browser to discard the entire JavaScript runtime and download a fresh HTML page from the server. **Client-side routing** (like React Router, TanStack Router, or Next.js `<Link>`) intercepts clicks, updates the browser address bar via the History API (`history.pushState`), and renders the matching React component tree in memory—preserving shared layouts, audio players, and state. Even better, storing filters and tabs in **URL search params** (`?tab=active&q=hooks`) makes UI state shareable and bookmarkable!

## Nested Layouts, `<Link>`, and Dynamic Route Params

Using React Router as an example, a parent `<Layout />` renders persistent navigation around an `<Outlet />` slot where child routes appear, while `:bookId` captures dynamic URL segments via `useParams()`.

```jsx
// App.jsx — declarative route tree with nested layout
import { BrowserRouter, Routes, Route, Link, Outlet, useParams } from "react-router-dom";

function AppLayout() {
  return (
    <div>
      <nav>
        <Link to="/">Home</Link> | <Link to="/books/react">React Book</Link>
      </nav>
      <main><Outlet /></main>
    </div>
  );
}

function BookDetail() {
  const { bookId } = useParams(); // Reads "react" from /books/react
  return <h1>Reading guide: {bookId}</h1>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<h1>Library Home</h1>} />
          <Route path="/books/:bookId" element={<BookDetail />} />
          <Route path="*" element={<h1>404 — Page Not Found</h1>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

## Storing Filter State in URL Search Params

Instead of hiding search filters inside `useState`, synchronize them with `useSearchParams()` so refreshing or sharing the URL restores the exact same view.

```jsx
import { useSearchParams } from "react-router-dom";

function CatalogFilter() {
  const [searchParams, setSearchParams] = useSearchParams();
  const level = searchParams.get("level") ?? "all";

  return (
    <select
      value={level}
      onChange={(e) => setSearchParams({ level: e.target.value })}
    >
      <option value="all">All Levels</option>
      <option value="beginner">Beginner</option>
      <option value="advanced">Advanced</option>
    </select>
  );
}
```

| Routing Style | How Navigation Works | Best For |
| :--- | :--- | :--- |
| Server / MPA (`<a>`) | Full HTML reload per URL | Static content sites |
| Client SPA (`react-router`) | Instant JS swap via History API | Dashboards & interactive apps |
| Hybrid Framework (`Next.js`) | Server-rendered initial load + client `<Link>` transitions | SEO-critical full-stack apps |

## Watch Out: Missing SPA Fallback on Production Servers

If a user refreshes `/books/react` directly on a static host (like Nginx or S3) without server fallback rules, the server looks for a physical `/books/react/index.html` file and returns a **404**. Configure static hosts to rewrite unknown routes to `index.html`, or use a framework like Next.js.

## Key Takeaways

- Client-side routers intercept `<Link>` clicks and update the URL via the History API without discarding in-memory React state.
- Nest shared chrome (navbars, sidebars) inside layout routes with `<Outlet />` and read dynamic path segments using `useParams()`.
- Store shareable filters, tabs, and sort orders in URL search params (`useSearchParams`) rather than hidden `useState`.

## Related Chapters

- [Props & Component Composition](/book/react/03-props-composition)
- [Derived State & Lifting State Up](/book/react/08-derived-state-lifting)
- [TypeScript with React & Next.js](/book/typescript/20-typescript-react-nextjs)

## Practice

1. Set up a multi-page router with `/`, `/courses`, `/courses/:slug`, and a `*` 404 fallback inside a shared `<Navbar />` layout.
2. Replace `useState` for a `"sort"` dropdown (`"newest"` vs `"popular"`) with `useSearchParams` and verify refreshing the browser keeps the selected sort.
3. Add a programmatic redirect using `useNavigate()` after a login form submits successfully.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Wrap child routes inside a parent layout route that renders `<Navbar />` and `<Outlet />`:

```jsx
<Routes>
  <Route element={<NavbarLayout />}>
    <Route path="/" element={<Home />} />
    <Route path="/courses" element={<Courses />} />
    <Route path="/courses/:slug" element={<CourseDetail />} />
    <Route path="*" element={<NotFound />} />
  </Route>
</Routes>
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Read and update the `?sort=` query parameter directly via `useSearchParams`:

```jsx
function CourseSort() {
  const [params, setParams] = useSearchParams();
  const sort = params.get("sort") ?? "newest";

  return (
    <select value={sort} onChange={(e) => setParams({ sort: e.target.value })}>
      <option value="newest">Newest</option>
      <option value="popular">Popular</option>
    </select>
  );
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Call `const navigate = useNavigate()` and invoke `navigate("/dashboard", { replace: true })` once authentication succeeds so pressing Back does not return to the login form.

</details>

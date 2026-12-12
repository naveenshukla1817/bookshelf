---
title: "09. Forms: Controlled vs Uncontrolled"
order: 9
readTime: "5 min"
level: "Intermediate"
---

# Forms: Controlled vs Uncontrolled

Why does React complain *"A component is changing an uncontrolled input to be controlled"*—and when should you skip `useState` altogether and use `FormData`?

## The Mental Model: Who Owns the Input's Value?

In HTML, an `<input>` manages its own text inside the DOM. In React, you choose between two ownership models:
- **Controlled input**: React state is the single source of truth (`value={email}` + `onChange`). Every keystroke updates React state, letting you validate live, format input, or disable Submit dynamically.
- **Uncontrolled input**: The DOM owns the value (`defaultValue` + `FormData` or `useRef`). React reads it only when submitted—ideal for simple forms with zero live validation.

| Feature | Controlled (`value` + `onChange`) | Uncontrolled (`FormData` / `ref`) |
| :--- | :--- | :--- |
| Live validation / formatting | Instant on every keystroke | On submit or blur |
| Re-renders per keystroke | Yes | None |
| Resetting form | `setForm(initialState)` | `e.currentTarget.reset()` |

## Multi-Field Controlled Forms with One State Object

Instead of creating separate `useState` hooks for every field, store one object and use computed property names (`[e.target.name]`).

```jsx
function SignupForm({ onSubmit }) {
  const [form, setForm] = useState({ name: "", email: "", role: "student" });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  const isValid = form.name.trim().length > 0 && form.email.includes("@");

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form); }}>
      <input name="name" value={form.name} onChange={handleChange} />
      <input name="email" type="email" value={form.email} onChange={handleChange} />
      <select name="role" value={form.role} onChange={handleChange}>
        <option value="student">Student</option>
        <option value="mentor">Mentor</option>
      </select>
      <button type="submit" disabled={!isValid}>Create Account</button>
    </form>
  );
}
```

## Uncontrolled Forms with `FormData`

When you only need values on submit, `new FormData(e.currentTarget)` reads every named input cleanly with zero keystroke re-renders.

```jsx
function QuickFeedback({ onSend }) {
  function handleSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    onSend(data); // { topic: "...", message: "..." }
    e.currentTarget.reset();
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="topic" defaultValue="General" required />
      <textarea name="message" required />
      <button type="submit">Send</button>
    </form>
  );
}
```

## Watch Out: Passing `undefined` to `value`

If `form.email` starts as `undefined` and later becomes `"a@b.com"`, React treats the input as uncontrolled first and controlled later—triggering the *"changing an uncontrolled input to be controlled"* warning. Always initialize controlled field strings to `""` (or use `value={form.email ?? ""}`).

## Key Takeaways

- Controlled inputs bind `value` + `onChange` to React state, enabling live validation, formatting, and dynamic button states on every keystroke.
- Uncontrolled forms use `defaultValue` and `new FormData(e.currentTarget)` on submit, avoiding per-keystroke re-renders for simple forms.
- Always initialize controlled string values to `""` (never `undefined`) and use `e.target.checked` for checkboxes.

## Related Chapters

- [Event Handling & Synthetic Events](/book/react/05-events-handlers)
- [HTML Forms](/book/html/04-forms)
- [Modern React 19 Features](/book/react/20-modern-react-19)

## Practice

1. Build a controlled 3-field profile form (`username`, `bio`, `newsletter` checkbox using `e.target.checked`) backed by a single `useState` object.
2. Create an uncontrolled login form using `FormData` that reads `email` and `password` on submit and resets the form.
3. Add live inline error messages to the controlled form that appear only when `email` lacks `"@"` after the user blurs the field.

<details>
<summary>Solution 1 — Explanation & Answer</summary>

Check `type === "checkbox"` inside `handleChange` so booleans read `checked` while text inputs read `value`:

```jsx
function ProfileForm() {
  const [form, setForm] = useState({ username: "", bio: "", newsletter: false });

  function handleChange(e) {
    const { name, type, value, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  }

  return (
    <form>
      <input name="username" value={form.username} onChange={handleChange} />
      <textarea name="bio" value={form.bio} onChange={handleChange} />
      <label>
        <input type="checkbox" name="newsletter" checked={form.newsletter} onChange={handleChange} />
        Subscribe
      </label>
    </form>
  );
}
```

</details>

<details>
<summary>Solution 2 — Explanation & Answer</summary>

Use `new FormData(e.currentTarget)` inside `onSubmit` and call `e.currentTarget.reset()` afterward:

```jsx
function LoginForm({ onLogin }) {
  function handleSubmit(e) {
    e.preventDefault();
    const { email, password } = Object.fromEntries(new FormData(e.currentTarget));
    onLogin({ email, password });
    e.currentTarget.reset();
  }

  return (
    <form onSubmit={handleSubmit}>
      <input name="email" type="email" required />
      <input name="password" type="password" required />
      <button type="submit">Log in</button>
    </form>
  );
}
```

</details>

<details>
<summary>Solution 3 — Explanation & Answer</summary>

Track `touched` state on `onBlur` and derive the error message during render:

```jsx
const [email, setEmail] = useState("");
const [touched, setTouched] = useState(false);
const emailError = touched && !email.includes("@") ? "Enter a valid email." : "";

// <input value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => setTouched(true)} />
// {emailError && <p role="alert">{emailError}</p>}
```

</details>

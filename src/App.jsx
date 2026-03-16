import { useEffect, useMemo, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'todos:v1'

function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((t) => t && typeof t === 'object')
      .map((t) => ({
        id: typeof t.id === 'string' ? t.id : crypto.randomUUID(),
        text: typeof t.text === 'string' ? t.text : '',
        completed: Boolean(t.completed),
        createdAt: typeof t.createdAt === 'number' ? t.createdAt : Date.now(),
      }))
      .filter((t) => t.text.trim().length > 0)
  } catch {
    return []
  }
}

function App() {
  const [todos, setTodos] = useState(() => loadTodos())
  const [text, setText] = useState('')
  const [filter, setFilter] = useState('all') // all | active | completed

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    } catch {
      // ignore storage quota / private mode errors
    }
  }, [todos])

  const visibleTodos = useMemo(() => {
    if (filter === 'active') return todos.filter((t) => !t.completed)
    if (filter === 'completed') return todos.filter((t) => t.completed)
    return todos
  }, [todos, filter])

  const remainingCount = useMemo(
    () => todos.reduce((acc, t) => acc + (t.completed ? 0 : 1), 0),
    [todos],
  )

  const completedCount = todos.length - remainingCount

  function addTodo() {
    const trimmed = text.trim()
    if (!trimmed) return
    setTodos((prev) => [
      { id: crypto.randomUUID(), text: trimmed, completed: false, createdAt: Date.now() },
      ...prev,
    ])
    setText('')
  }

  function toggleTodo(id) {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)))
  }

  function deleteTodo(id) {
    setTodos((prev) => prev.filter((t) => t.id !== id))
  }

  function clearCompleted() {
    setTodos((prev) => prev.filter((t) => !t.completed))
  }

  return (
    <div className="todoPage">
      <header className="todoHeader">
        <h1>Todo List</h1>
        <p className="subtitle">Fast, simple, and saved in your browser.</p>
      </header>

      <section className="todoCard" aria-label="Add a todo">
        <div className="inputRow">
          <input
            className="todoInput"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What do you need to do?"
            onKeyDown={(e) => {
              if (e.key === 'Enter') addTodo()
            }}
            aria-label="New todo"
          />
          <button className="primaryBtn" onClick={addTodo} disabled={!text.trim()}>
            Add
          </button>
        </div>

        <div className="toolbar">
          <div className="filters" role="tablist" aria-label="Todo filters">
            <button
              className={filter === 'all' ? 'chip active' : 'chip'}
              onClick={() => setFilter('all')}
              role="tab"
              aria-selected={filter === 'all'}
            >
              All
            </button>
            <button
              className={filter === 'active' ? 'chip active' : 'chip'}
              onClick={() => setFilter('active')}
              role="tab"
              aria-selected={filter === 'active'}
            >
              Active
            </button>
            <button
              className={filter === 'completed' ? 'chip active' : 'chip'}
              onClick={() => setFilter('completed')}
              role="tab"
              aria-selected={filter === 'completed'}
            >
              Completed
            </button>
          </div>

          <div className="stats" aria-label="Todo stats">
            <span>
              <strong>{remainingCount}</strong> left
            </span>
            <span className="dot">·</span>
            <span>
              <strong>{completedCount}</strong> done
            </span>
          </div>
        </div>
      </section>

      <section className="todoCard" aria-label="Todo items">
        {visibleTodos.length === 0 ? (
          <div className="emptyState">
            <div className="emptyTitle">Nothing here.</div>
            <div className="emptyHint">
              {filter === 'completed'
                ? 'No completed todos yet.'
                : filter === 'active'
                  ? 'No active todos — nice.'
                  : 'Add your first todo above.'}
            </div>
          </div>
        ) : (
          <ul className="todoList">
            {visibleTodos.map((t) => (
              <li key={t.id} className={t.completed ? 'todoItem completed' : 'todoItem'}>
                <label className="todoMain">
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() => toggleTodo(t.id)}
                    aria-label={t.completed ? `Mark ${t.text} as not done` : `Mark ${t.text} as done`}
                  />
                  <span className="todoText">{t.text}</span>
                </label>
                <button className="ghostBtn" onClick={() => deleteTodo(t.id)} aria-label={`Delete ${t.text}`}>
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="footerRow">
          <button className="dangerBtn" onClick={clearCompleted} disabled={completedCount === 0}>
            Clear completed
          </button>
          <div className="hint">Tip: press Enter to add.</div>
        </div>
      </section>
    </div>
  )
}

export default App

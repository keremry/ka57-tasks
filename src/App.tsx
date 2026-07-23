import { useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent, type ReactNode } from 'react'
import {
  LISTS,
  PRIORITY_META,
  PRIORITY_RANK,
  SEED_TASKS,
  formatLongDate,
  formatShortDate,
  isToday,
  isUpcoming,
  normalizeTask,
  todayISO,
  uid,
  type Filter,
  type ListId,
  type Priority,
  type Task,
} from './types'
import './App.css'

const STORAGE_KEY = 'ka57-tasks-v2'
const THEME_KEY = 'ka57-theme'

function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem('ka57-tasks-v1')
    if (!raw) return SEED_TASKS
    const parsed = JSON.parse(raw) as Partial<Task>[]
    if (!Array.isArray(parsed)) return SEED_TASKS
    return parsed.map((item, index) =>
      normalizeTask(
        {
          id: String(item.id ?? uid()),
          title: String(item.title ?? 'Untitled'),
          completed: item.completed,
          listId: item.listId,
          dueDate: item.dueDate ?? null,
          priority: item.priority,
          order: item.order,
          createdAt: item.createdAt,
          completedAt: item.completedAt ?? null,
        },
        index,
      ),
    )
  } catch {
    return SEED_TASKS
  }
}

function loadTheme(): 'light' | 'dark' {
  const saved = localStorage.getItem(THEME_KEY)
  if (saved === 'dark' || saved === 'light') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function IconInbox() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4 13h4l2 3h4l2-3h4v5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-5Z" />
      <path d="M4 13 6.5 5h11L20 13" />
    </svg>
  )
}

function IconToday() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M8 3.5v3M16 3.5v3M3.5 10h17" />
      <circle cx="12" cy="15" r="1.25" fill="currentColor" stroke="none" />
    </svg>
  )
}

function IconUpcoming() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M8 3.5v3M16 3.5v3M3.5 10h17" />
      <path d="M12 13.5v3.5l2.5 1.5" />
    </svg>
  )
}

function IconAll() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M8 7h12M8 12h12M8 17h12" />
      <path d="M4.5 7h.01M4.5 12h.01M4.5 17h.01" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

function IconCheck() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconPlus() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  )
}

function IconSearch() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16.5 16.5 20.5 20.5" strokeLinecap="round" />
    </svg>
  )
}

function IconTrash() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M8 7l1 12a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1l1-12" strokeLinecap="round" />
    </svg>
  )
}

function IconTasks() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="7" cy="7" r="3" />
      <path d="M12 7h8M12 17h8" />
      <circle cx="7" cy="17" r="3" />
      <path d="M5.8 7l1 1 2-2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function IconCalendar() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M8 3.5v3M16 3.5v3M3.5 10h17" />
    </svg>
  )
}

function IconDocs() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M7 3.5h7.5L19 8v12.5a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" />
      <path d="M14.5 3.5V8H19" />
    </svg>
  )
}

function IconSun() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.2 5.2l1.8 1.8M17 17l1.8 1.8M17 7l1.8-1.8M5.2 18.8 7 17" strokeLinecap="round" />
    </svg>
  )
}

function IconMoon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M19 14.5A7.5 7.5 0 1 1 9.5 5 6 6 0 0 0 19 14.5Z" strokeLinejoin="round" />
    </svg>
  )
}

function IconGrip() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="9" cy="7" r="1.3" />
      <circle cx="15" cy="7" r="1.3" />
      <circle cx="9" cy="12" r="1.3" />
      <circle cx="15" cy="12" r="1.3" />
      <circle cx="9" cy="17" r="1.3" />
      <circle cx="15" cy="17" r="1.3" />
    </svg>
  )
}

function ProgressRing({ done, total }: { done: number; total: number }) {
  const r = 7
  const c = 2 * Math.PI * r
  const pct = total === 0 ? 0 : done / total
  return (
    <svg className="ring" width="18" height="18" viewBox="0 0 18 18">
      <circle cx="9" cy="9" r={r} fill="none" stroke="rgba(127,127,127,0.25)" strokeWidth="2" />
      <circle
        cx="9"
        cy="9"
        r={r}
        fill="none"
        stroke="var(--accent)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - pct)}
        transform="rotate(-90 9 9)"
      />
    </svg>
  )
}

const FILTERS: { id: Filter; label: string; icon: () => ReactNode }[] = [
  { id: 'inbox', label: 'Inbox', icon: IconInbox },
  { id: 'today', label: 'Today', icon: IconToday },
  { id: 'upcoming', label: 'Upcoming', icon: IconUpcoming },
  { id: 'all', label: 'All Tasks', icon: IconAll },
]

const PRIORITIES: Priority[] = ['none', 'low', 'medium', 'high']

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks)
  const [filter, setFilter] = useState<Filter>('inbox')
  const [activeList, setActiveList] = useState<ListId | 'all'>('all')
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState('')
  const [dueDraft, setDueDraft] = useState(todayISO())
  const [listDraft, setListDraft] = useState<ListId>('inbox')
  const [priorityDraft, setPriorityDraft] = useState<Priority>('none')
  const [showComposer, setShowComposer] = useState(false)
  const [showLogbook, setShowLogbook] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [entered, setEntered] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>(loadTheme)
  const [dragId, setDragId] = useState<string | null>(null)
  const [dropId, setDropId] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  useEffect(() => {
    const t = requestAnimationFrame(() => setEntered(true))
    return () => cancelAnimationFrame(t)
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  useEffect(() => {
    if (showComposer) inputRef.current?.focus()
  }, [showComposer])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      if (e.key === 'Escape') {
        setShowComposer(false)
        setShowLogbook(false)
        setShowShortcuts(false)
        setSidebarOpen(false)
        return
      }

      if (typing) return

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault()
        setShowComposer(true)
      } else if (e.key === '/' ) {
        e.preventDefault()
        searchRef.current?.focus()
      } else if (e.key === 'd' || e.key === 'D') {
        e.preventDefault()
        setTheme((t) => (t === 'dark' ? 'light' : 'dark'))
      } else if (e.key === '?') {
        e.preventDefault()
        setShowShortcuts(true)
      } else if (e.key === '1') setFilter('inbox')
      else if (e.key === '2') setFilter('today')
      else if (e.key === '3') setFilter('upcoming')
      else if (e.key === '4') setFilter('all')
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const openCounts = useMemo(() => {
    const open = tasks.filter((t) => !t.completed)
    return {
      inbox: open.filter((t) => t.listId === 'inbox').length,
      today: open.filter((t) => isToday(t.dueDate)).length,
      upcoming: open.filter((t) => isUpcoming(t.dueDate)).length,
      all: open.length,
    }
  }, [tasks])

  const listStats = useMemo(() => {
    return LISTS.map((list) => {
      const inList = tasks.filter((t) => t.listId === list.id)
      const done = inList.filter((t) => t.completed).length
      return { ...list, total: inList.length, done, open: inList.length - done }
    })
  }, [tasks])

  const visibleTasks = useMemo(() => {
    const q = query.trim().toLowerCase()
    return tasks
      .filter((t) => {
        if (filter === 'inbox') return !t.completed && t.listId === 'inbox'
        if (filter === 'today') return !t.completed && isToday(t.dueDate)
        if (filter === 'upcoming') return !t.completed && isUpcoming(t.dueDate)
        return true
      })
      .filter((t) => (activeList === 'all' ? true : t.listId === activeList))
      .filter((t) => (q ? t.title.toLowerCase().includes(q) : true))
      .sort((a, b) => {
        if (filter === 'all') {
          return (
            Number(a.completed) - Number(b.completed) ||
            a.order - b.order ||
            PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
          )
        }
        return a.order - b.order || PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
      })
  }, [tasks, filter, activeList, query])

  const completed = useMemo(
    () => tasks.filter((t) => t.completed).sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0)),
    [tasks],
  )

  const pinnedLists = listStats.filter((l) => l.open > 0 && l.id !== 'inbox')

  function flash(msg: string) {
    setToast(msg)
  }

  function addTask(e?: FormEvent) {
    e?.preventDefault()
    const title = draft.trim()
    if (!title) return
    const minOrder = tasks.reduce((min, t) => Math.min(min, t.order), 0)
    const task: Task = {
      id: uid(),
      title,
      completed: false,
      listId: listDraft,
      dueDate: dueDraft || null,
      priority: priorityDraft,
      order: minOrder - 1,
      createdAt: Date.now(),
      completedAt: null,
    }
    setTasks((prev) => [task, ...prev])
    setDraft('')
    setPriorityDraft('none')
    setShowComposer(false)
    flash('Task successfully created')
  }

  function toggleTask(id: string) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              completed: !t.completed,
              completedAt: !t.completed ? Date.now() : null,
            }
          : t,
      ),
    )
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((t) => t.id !== id))
    flash('Task deleted')
  }

  function cyclePriority(id: string) {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t
        const idx = PRIORITIES.indexOf(t.priority)
        return { ...t, priority: PRIORITIES[(idx + 1) % PRIORITIES.length] }
      }),
    )
  }

  function clearCompleted() {
    setTasks((prev) => prev.filter((t) => !t.completed))
    flash('Cleared completed tasks')
  }

  function onDragStart(id: string) {
    setDragId(id)
  }

  function onDragOver(e: DragEvent, id: string) {
    e.preventDefault()
    if (id !== dropId) setDropId(id)
  }

  function onDrop(targetId: string) {
    if (!dragId || dragId === targetId) {
      setDragId(null)
      setDropId(null)
      return
    }

    setTasks((prev) => {
      const ordered = [...prev].sort((a, b) => a.order - b.order)
      const from = ordered.findIndex((t) => t.id === dragId)
      const to = ordered.findIndex((t) => t.id === targetId)
      if (from < 0 || to < 0) return prev
      const [moved] = ordered.splice(from, 1)
      ordered.splice(to, 0, moved)
      return ordered.map((t, index) => ({ ...t, order: index }))
    })

    setDragId(null)
    setDropId(null)
    flash('Task order updated')
  }

  return (
    <div className={`app ${entered ? 'is-in' : ''}`}>
      <div className="grain" aria-hidden />

      {sidebarOpen && (
        <button className="scrim" aria-label="Close sidebar" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="space">
          <div className="mark">
            <span className="mark-tile" />
            <div>
              <strong>ka57</strong>
              <span>My Space</span>
            </div>
          </div>
          <button
            className="new-doc"
            onClick={() => {
              setShowComposer(true)
              setSidebarOpen(false)
            }}
          >
            <IconPlus />
            New Task
            <kbd>N</kbd>
          </button>
        </div>

        <nav className="nav">
          <button className="nav-item" type="button" disabled>
            <IconDocs />
            All Docs
          </button>
          <button className="nav-item active" type="button">
            <IconTasks />
            Tasks
          </button>
          <button
            className="nav-item"
            type="button"
            onClick={() => {
              setFilter('today')
              setSidebarOpen(false)
            }}
          >
            <IconCalendar />
            Calendar
          </button>
        </nav>

        <div className="section">
          <p className="section-label">Lists</p>
          <button
            className={`nav-item ${activeList === 'all' ? 'active' : ''}`}
            onClick={() => setActiveList('all')}
          >
            <span className="dot" style={{ background: 'var(--ink)' }} />
            All lists
          </button>
          {listStats.map((list) => (
            <button
              key={list.id}
              className={`nav-item ${activeList === list.id ? 'active' : ''}`}
              onClick={() => {
                setActiveList(list.id)
                setSidebarOpen(false)
              }}
            >
              <span className="dot" style={{ background: list.color }} />
              {list.name}
              <em>{list.open}</em>
            </button>
          ))}
        </div>

        <div className="sidebar-foot">
          <button type="button" onClick={() => setShowLogbook(true)} title="Logbook">
            <IconCheck />
          </button>
          <button type="button" onClick={clearCompleted} title="Clear completed">
            <IconTrash />
          </button>
          <button type="button" onClick={() => setShowShortcuts(true)} title="Shortcuts">
            ?
          </button>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <span />
            <span />
          </button>
          <div className="search">
            <IconSearch />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tasks"
              autoComplete="off"
              aria-label="Search tasks"
            />
            <kbd>/</kbd>
          </div>
          <div className="top-actions">
            <button
              className="theme-btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              aria-label="Toggle theme"
              title="Toggle theme (D)"
            >
              {theme === 'dark' ? <IconSun /> : <IconMoon />}
            </button>
            <div className="avatar" title="ka57">
              K
            </div>
          </div>
        </header>

        <div className="content">
          <div className="page-head">
            <button className="add-circle" onClick={() => setShowComposer((v) => !v)} aria-label="Add task">
              <IconPlus />
            </button>
            <h1>Tasks</h1>
            <span className="count-pill">{openCounts.all} open</span>
          </div>

          <div className="filters">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                className={`filter ${filter === f.id ? 'active' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                <f.icon />
                {f.label}
                <span>{openCounts[f.id]}</span>
              </button>
            ))}
          </div>

          {showComposer && (
            <form className="composer" onSubmit={addTask}>
              <div className="composer-shell">
                <div className="composer-inner">
                  <input
                    ref={inputRef}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="What needs to get done?"
                  />
                  <div className="composer-meta">
                    <label>
                      Due
                      <input type="date" value={dueDraft} onChange={(e) => setDueDraft(e.target.value)} />
                    </label>
                    <label>
                      List
                      <select value={listDraft} onChange={(e) => setListDraft(e.target.value as ListId)}>
                        {LISTS.map((l) => (
                          <option key={l.id} value={l.id}>
                            {l.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Priority
                      <select value={priorityDraft} onChange={(e) => setPriorityDraft(e.target.value as Priority)}>
                        {PRIORITIES.map((p) => (
                          <option key={p} value={p}>
                            {PRIORITY_META[p].label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <div className="composer-actions">
                      <button type="button" className="ghost" onClick={() => setShowComposer(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="primary">
                        Add task
                        <span>
                          <IconPlus />
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          )}

          <section className="task-section">
            <div className="section-title">
              <h2>{FILTERS.find((f) => f.id === filter)?.label}</h2>
              <button className="linkish" onClick={() => setShowLogbook(true)}>
                Show completed
              </button>
            </div>

            {visibleTasks.length === 0 ? (
              <div className="empty">
                <p>Nothing here yet.</p>
                <button onClick={() => setShowComposer(true)}>Add your first task</button>
              </div>
            ) : (
              <ul className="task-list">
                {visibleTasks.map((task, i) => {
                  const list = LISTS.find((l) => l.id === task.listId)
                  const priority = PRIORITY_META[task.priority]
                  return (
                    <li
                      key={task.id}
                      className={`task ${task.completed ? 'done' : ''} ${dropId === task.id ? 'drop-target' : ''} ${dragId === task.id ? 'dragging' : ''}`}
                      style={{ animationDelay: `${i * 40}ms` }}
                      draggable={!task.completed}
                      onDragStart={() => onDragStart(task.id)}
                      onDragOver={(e) => onDragOver(e, task.id)}
                      onDrop={() => onDrop(task.id)}
                      onDragEnd={() => {
                        setDragId(null)
                        setDropId(null)
                      }}
                    >
                      <span className="grip" aria-hidden>
                        <IconGrip />
                      </span>
                      <button
                        className={`check ${task.completed ? 'on' : ''}`}
                        onClick={() => toggleTask(task.id)}
                        aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
                      >
                        {task.completed && <IconCheck />}
                      </button>
                      <div className="task-body">
                        <p>{task.title}</p>
                        <div className="meta">
                          {task.dueDate && (
                            <span className={`chip ${isToday(task.dueDate) ? 'today' : ''}`}>
                              {isToday(task.dueDate) ? 'Today' : formatShortDate(task.dueDate)}
                            </span>
                          )}
                          {task.priority !== 'none' && (
                            <button
                              type="button"
                              className="chip priority"
                              style={{ ['--chip' as string]: priority.color }}
                              onClick={() => cyclePriority(task.id)}
                              title="Cycle priority"
                            >
                              {priority.label}
                            </button>
                          )}
                          {task.priority === 'none' && !task.completed && (
                            <button type="button" className="chip faint" onClick={() => cyclePriority(task.id)}>
                              Set priority
                            </button>
                          )}
                          {list && filter !== 'inbox' && (
                            <span className="chip list" style={{ ['--chip' as string]: list.color }}>
                              {list.name}
                            </span>
                          )}
                          {task.dueDate && filter === 'all' && (
                            <span className="due-hint">{formatLongDate(task.dueDate)}</span>
                          )}
                        </div>
                      </div>
                      <button className="delete" onClick={() => deleteTask(task.id)} aria-label="Delete task">
                        <IconTrash />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {filter === 'all' && pinnedLists.length > 0 && (
            <section className="docs-section">
              <h2>Lists with tasks</h2>
              <div className="docs-grid">
                {pinnedLists.map((list) => (
                  <button
                    key={list.id}
                    className="doc-card"
                    onClick={() => {
                      setActiveList(list.id)
                      setFilter('all')
                    }}
                  >
                    <div className="doc-top">
                      <span className="dot" style={{ background: list.color }} />
                      <ProgressRing done={list.done} total={list.total} />
                    </div>
                    <strong>{list.name}</strong>
                    <span>
                      {list.open} task{list.open === 1 ? '' : 's'} to do
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {showLogbook && (
        <div className="modal-root" role="dialog" aria-modal="true" aria-label="Logbook">
          <button className="scrim" onClick={() => setShowLogbook(false)} aria-label="Close logbook" />
          <div className="logbook">
            <div className="logbook-head">
              <h3>Logbook — Completed</h3>
              <button onClick={() => setShowLogbook(false)} aria-label="Close">
                ×
              </button>
            </div>
            {completed.length === 0 ? (
              <p className="empty-inline">No completed tasks yet.</p>
            ) : (
              <ul>
                {completed.map((task) => (
                  <li key={task.id}>
                    <button className="check on" onClick={() => toggleTask(task.id)} aria-label="Restore task">
                      <IconCheck />
                    </button>
                    {task.dueDate && <span className="chip today">{formatShortDate(task.dueDate)}</span>}
                    <p>{task.title}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {showShortcuts && (
        <div className="modal-root" role="dialog" aria-modal="true" aria-label="Keyboard shortcuts">
          <button className="scrim" onClick={() => setShowShortcuts(false)} aria-label="Close shortcuts" />
          <div className="logbook shortcuts">
            <div className="logbook-head">
              <h3>Keyboard shortcuts</h3>
              <button onClick={() => setShowShortcuts(false)} aria-label="Close">
                ×
              </button>
            </div>
            <ul className="shortcut-list">
              <li>
                <span>New task</span>
                <kbd>N</kbd>
              </li>
              <li>
                <span>Focus search</span>
                <kbd>/</kbd>
              </li>
              <li>
                <span>Toggle theme</span>
                <kbd>D</kbd>
              </li>
              <li>
                <span>Inbox / Today / Upcoming / All</span>
                <span className="keys">
                  <kbd>1</kbd>
                  <kbd>2</kbd>
                  <kbd>3</kbd>
                  <kbd>4</kbd>
                </span>
              </li>
              <li>
                <span>Close panels</span>
                <kbd>Esc</kbd>
              </li>
            </ul>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

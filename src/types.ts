export type Filter = 'inbox' | 'today' | 'upcoming' | 'all'

export type ListId = 'inbox' | 'personal' | 'work' | 'errands'

export type Priority = 'none' | 'low' | 'medium' | 'high'

export interface Task {
  id: string
  title: string
  completed: boolean
  listId: ListId
  dueDate: string | null
  priority: Priority
  order: number
  createdAt: number
  completedAt: number | null
}

export interface ListMeta {
  id: ListId
  name: string
  color: string
}

export const LISTS: ListMeta[] = [
  { id: 'inbox', name: 'Inbox', color: '#3b82f6' },
  { id: 'personal', name: 'Personal', color: '#10b981' },
  { id: 'work', name: 'Work', color: '#f59e0b' },
  { id: 'errands', name: 'Errands', color: '#8b5cf6' },
]

export const PRIORITY_META: Record<
  Priority,
  { label: string; color: string }
> = {
  none: { label: 'None', color: '#9a9aa5' },
  low: { label: 'Low', color: '#38bdf8' },
  medium: { label: 'Medium', color: '#f59e0b' },
  high: { label: 'High', color: '#ef4444' },
}

export const PRIORITY_RANK: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
  none: 3,
}

function isoDaysFromNow(days: number): string {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export const SEED_TASKS: Task[] = [
  {
    id: 't1',
    title: 'Create packing checklist for the weekend trip',
    completed: false,
    listId: 'personal',
    dueDate: isoDaysFromNow(0),
    priority: 'medium',
    order: 0,
    createdAt: Date.now() - 86400000 * 2,
    completedAt: null,
  },
  {
    id: 't2',
    title: 'Check passport validity and renew if needed',
    completed: false,
    listId: 'errands',
    dueDate: isoDaysFromNow(3),
    priority: 'high',
    order: 1,
    createdAt: Date.now() - 86400000,
    completedAt: null,
  },
  {
    id: 't3',
    title: 'Book transportation and accommodation',
    completed: false,
    listId: 'inbox',
    dueDate: isoDaysFromNow(5),
    priority: 'high',
    order: 2,
    createdAt: Date.now() - 3600000,
    completedAt: null,
  },
  {
    id: 't4',
    title: 'Send weekly status update to the team',
    completed: false,
    listId: 'work',
    dueDate: isoDaysFromNow(0),
    priority: 'medium',
    order: 3,
    createdAt: Date.now() - 7200000,
    completedAt: null,
  },
  {
    id: 't5',
    title: 'Review design notes from yesterday',
    completed: true,
    listId: 'work',
    dueDate: isoDaysFromNow(-1),
    priority: 'low',
    order: 4,
    createdAt: Date.now() - 86400000 * 3,
    completedAt: Date.now() - 3600000,
  },
  {
    id: 't6',
    title: 'Pick up laundry and dry cleaning',
    completed: false,
    listId: 'errands',
    dueDate: isoDaysFromNow(1),
    priority: 'none',
    order: 5,
    createdAt: Date.now() - 5400000,
    completedAt: null,
  },
]

export function normalizeTask(raw: Partial<Task> & { id: string; title: string }, index = 0): Task {
  return {
    id: raw.id,
    title: raw.title,
    completed: Boolean(raw.completed),
    listId: (raw.listId as ListId) || 'inbox',
    dueDate: raw.dueDate ?? null,
    priority: (raw.priority as Priority) || 'none',
    order: typeof raw.order === 'number' ? raw.order : index,
    createdAt: raw.createdAt ?? Date.now(),
    completedAt: raw.completedAt ?? null,
  }
}

export function todayISO(): string {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  return d.toISOString().slice(0, 10)
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso + 'T12:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function formatLongDate(iso: string): string {
  const d = new Date(iso + 'T12:00:00')
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
}

export function isToday(iso: string | null): boolean {
  return iso === todayISO()
}

export function isUpcoming(iso: string | null): boolean {
  if (!iso) return false
  return iso > todayISO()
}

export function uid(): string {
  return `t_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}

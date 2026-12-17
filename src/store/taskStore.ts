import { create } from 'zustand';
import type { Task, TaskDraft, TaskPriority, TaskStatus } from '../types';
import { createId, storage } from '../services/storage';

/**
 * Task store — single source of truth for tasks and list filters.
 * Every mutation persists the full task list through the storage service,
 * so tasks survive app restarts (local data storage requirement).
 */
export type StatusFilter = TaskStatus | 'all';
export type PriorityFilter = TaskPriority | 'all';

interface TaskState {
  tasks: Task[];
  loadedForUserId: string | null;
  search: string;
  statusFilter: StatusFilter;
  priorityFilter: PriorityFilter;
  loadForUser: (userId: string) => Promise<void>;
  addTask: (ownerId: string, draft: TaskDraft) => Promise<void>;
  updateTask: (id: string, draft: TaskDraft) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  cycleStatus: (id: string) => Promise<void>;
  setSearch: (value: string) => void;
  setStatusFilter: (value: StatusFilter) => void;
  setPriorityFilter: (value: PriorityFilter) => void;
  clearFilters: () => void;
}

const NEXT_STATUS: Record<TaskStatus, TaskStatus> = {
  todo: 'in_progress',
  in_progress: 'done',
  done: 'todo',
};

const PRIORITY_RANK: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };

function seedTasks(ownerId: string): Task[] {
  const now = new Date().toISOString();
  const base = { ownerId, createdAt: now, updatedAt: now };
  return [
    {
      ...base, id: createId(), title: 'Deliver documents to client office',
      description: 'Collect the signed agreement from the front desk and hand it to the client.',
      client: 'Sample client', location: 'Marathahalli, Bengaluru', status: 'todo',
      priority: 'high', dueDate: 'Today', payout: '500',
    },
    {
      ...base, id: createId(), title: 'Product photo shoot for a local store',
      description: 'Shoot 20 product photos and share the edited set by evening.',
      client: 'Sample store', location: 'Indiranagar, Bengaluru', status: 'in_progress',
      priority: 'medium', dueDate: 'Tomorrow', payout: '1500',
    },
    {
      ...base, id: createId(), title: 'Weekly inventory check',
      description: 'Count stock, note damaged items and submit the report.',
      client: 'Sample warehouse', location: 'Whitefield, Bengaluru', status: 'done',
      priority: 'low', dueDate: 'Yesterday', payout: '800',
    },
  ];
}

export const useTaskStore = create<TaskState>((set, get) => {
  const persist = async (tasks: Task[]) => {
    set({ tasks });
    const all = await storage.loadTasks<Task>();
    const others = all.filter((t) => t.ownerId !== get().loadedForUserId);
    await storage.saveTasks([...others, ...tasks]);
  };

  return {
    tasks: [],
    loadedForUserId: null,
    search: '',
    statusFilter: 'all',
    priorityFilter: 'all',

    loadForUser: async (userId) => {
      if (get().loadedForUserId === userId) return;
      const all = await storage.loadTasks<Task>();
      let mine = all.filter((t) => t.ownerId === userId);
      if (mine.length === 0) {
        mine = seedTasks(userId);
        await storage.saveTasks([...all, ...mine]);
      }
      set({ tasks: mine, loadedForUserId: userId, search: '', statusFilter: 'all', priorityFilter: 'all' });
    },

    addTask: async (ownerId, draft) => {
      const now = new Date().toISOString();
      const task: Task = { ...draft, id: createId(), ownerId, createdAt: now, updatedAt: now };
      await persist([task, ...get().tasks]);
    },

    updateTask: async (id, draft) => {
      await persist(
        get().tasks.map((t) =>
          t.id === id ? { ...t, ...draft, updatedAt: new Date().toISOString() } : t,
        ),
      );
    },

    deleteTask: async (id) => {
      await persist(get().tasks.filter((t) => t.id !== id));
    },

    cycleStatus: async (id) => {
      await persist(
        get().tasks.map((t) =>
          t.id === id
            ? { ...t, status: NEXT_STATUS[t.status], updatedAt: new Date().toISOString() }
            : t,
        ),
      );
    },

    setSearch: (search) => set({ search }),
    setStatusFilter: (statusFilter) => set({ statusFilter }),
    setPriorityFilter: (priorityFilter) => set({ priorityFilter }),
    clearFilters: () => set({ search: '', statusFilter: 'all', priorityFilter: 'all' }),
  };
});

/** Pure selector: applies search + status + priority filters, high priority first. */
export function selectVisibleTasks(state: TaskState): Task[] {
  const query = state.search.trim().toLowerCase();
  return state.tasks
    .filter((t) => state.statusFilter === 'all' || t.status === state.statusFilter)
    .filter((t) => state.priorityFilter === 'all' || t.priority === state.priorityFilter)
    .filter(
      (t) =>
        !query ||
        [t.title, t.description, t.client, t.location]
          .join(' ')
          .toLowerCase()
          .includes(query),
    )
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
}

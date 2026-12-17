export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface User {
  id: string;
  name: string;
  email: string;
  /** Demo-only local hash. A production app must authenticate against a backend. */
  passwordHash: string;
  createdAt: string;
}

export interface Task {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  client: string;
  location: string;
  status: TaskStatus;
  priority: TaskPriority;
  /** Free-form display date, e.g. "19 Dec 2026" — kept simple for gig work. */
  dueDate: string;
  /** Optional expected payout in INR, as entered by the worker. */
  payout: string;
  createdAt: string;
  updatedAt: string;
}

export type TaskDraft = Omit<Task, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>;

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

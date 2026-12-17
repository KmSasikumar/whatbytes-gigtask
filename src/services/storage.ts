import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Thin persistence layer. Stores depend on this service instead of calling
 * AsyncStorage directly, so the backing store can be swapped (e.g. SQLite
 * or a REST API) without touching UI or store logic.
 */
const KEYS = {
  users: 'gigtask/users/v1',
  session: 'gigtask/session/v1',
  tasks: 'gigtask/tasks/v1',
} as const;

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

async function writeJson(key: string, value: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  loadUsers: <T>() => readJson<T[]>(KEYS.users, []),
  saveUsers: (users: unknown) => writeJson(KEYS.users, users),
  loadSession: () => readJson<string | null>(KEYS.session, null),
  saveSession: (userId: string | null) =>
    userId ? writeJson(KEYS.session, userId) : AsyncStorage.removeItem(KEYS.session),
  loadTasks: <T>() => readJson<T[]>(KEYS.tasks, []),
  saveTasks: (tasks: unknown) => writeJson(KEYS.tasks, tasks),
};

/** Small non-cryptographic hash so plain passwords are never stored as-is. Demo only. */
export function hashPassword(password: string): string {
  let hash = 5381;
  for (let i = 0; i < password.length; i += 1) {
    hash = ((hash << 5) + hash + password.charCodeAt(i)) >>> 0;
  }
  return `h${hash.toString(16)}`;
}

export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

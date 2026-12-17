import { create } from 'zustand';
import type { User } from '../types';
import { createId, hashPassword, storage } from '../services/storage';

/**
 * Auth store — the Riverpod "provider" / Bloc "cubit" equivalent for this app.
 * Zustand was chosen because Bloc and Riverpod are Flutter libraries and are
 * not native to React Native; Zustand gives the same separation of concerns:
 * one focused store per feature, immutable state updates, selector-based
 * subscriptions, and actions living next to the state they mutate.
 */
interface AuthState {
  user: User | null;
  hydrated: boolean;
  error: string | null;
  hydrate: () => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
}

const normalizeEmail = (email: string) => email.trim().toLowerCase();
const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  hydrated: false,
  error: null,

  hydrate: async () => {
    const [users, sessionId] = await Promise.all([
      storage.loadUsers<User>(),
      storage.loadSession(),
    ]);
    set({ user: users.find((u) => u.id === sessionId) ?? null, hydrated: true });
  },

  register: async (name, email, password) => {
    const cleanName = name.trim();
    const cleanEmail = normalizeEmail(email);
    if (cleanName.length < 2) return set({ error: 'Please enter your name.' }), false;
    if (!isValidEmail(cleanEmail)) return set({ error: 'Please enter a valid email.' }), false;
    if (password.length < 6) return set({ error: 'Password must be at least 6 characters.' }), false;

    const users = await storage.loadUsers<User>();
    if (users.some((u) => u.email === cleanEmail)) {
      set({ error: 'An account with this email already exists. Please log in.' });
      return false;
    }
    const user: User = {
      id: createId(),
      name: cleanName,
      email: cleanEmail,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    await storage.saveUsers([...users, user]);
    await storage.saveSession(user.id);
    set({ user, error: null });
    return true;
  },

  login: async (email, password) => {
    const cleanEmail = normalizeEmail(email);
    if (!isValidEmail(cleanEmail) || !password) {
      set({ error: 'Enter your email and password.' });
      return false;
    }
    const users = await storage.loadUsers<User>();
    const user = users.find(
      (u) => u.email === cleanEmail && u.passwordHash === hashPassword(password),
    );
    if (!user) {
      set({ error: 'Invalid email or password.' });
      return false;
    }
    await storage.saveSession(user.id);
    set({ user, error: null });
    return true;
  },

  logout: async () => {
    await storage.saveSession(null);
    set({ user: null, error: null });
  },

  clearError: () => set({ error: null }),
}));

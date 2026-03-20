import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type StoredUser = {
  id: string;
  username: string;
  passwordHash: string;
  salt: string;
  preferredLanguages: string[];
  languagesOnboarded: boolean;
};

type AuthState = {
  users: StoredUser[];
  sessionUserId: string | null;
  register: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  login: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  setPreferredLanguages: (codes: string[]) => void;
  getSessionUser: () => StoredUser | null;
  getPreferredLanguages: () => string[];
};

async function hashPassword(password: string, salt: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${salt}:${password}`,
  );
}

async function randomSalt(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(16);
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function normalizeUsername(u: string) {
  return u.trim().toLowerCase();
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      users: [],
      sessionUserId: null,

      getSessionUser: () => {
        const id = get().sessionUserId;
        if (!id) {
          return null;
        }
        return get().users.find(u => u.id === id) ?? null;
      },

      getPreferredLanguages: () => {
        const u = get().getSessionUser();
        return u?.preferredLanguages?.length ? u.preferredLanguages : ['en', 'hi'];
      },

      register: async (username, password) => {
        const name = normalizeUsername(username);
        if (name.length < 3) {
          return { ok: false, error: 'Username must be at least 3 characters.' };
        }
        if (password.length < 4) {
          return { ok: false, error: 'Password must be at least 4 characters.' };
        }
        if (get().users.some(u => normalizeUsername(u.username) === name)) {
          return { ok: false, error: 'That username is already taken.' };
        }
        const id = `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
        const salt = await randomSalt();
        const passwordHash = await hashPassword(password, salt);
        const user: StoredUser = {
          id,
          username: username.trim(),
          passwordHash,
          salt,
          preferredLanguages: [],
          languagesOnboarded: false,
        };
        set(s => ({
          users: [...s.users, user],
          sessionUserId: id,
        }));
        return { ok: true };
      },

      login: async (username, password) => {
        const name = normalizeUsername(username);
        const user = get().users.find(u => normalizeUsername(u.username) === name);
        if (!user) {
          return { ok: false, error: 'Unknown username or wrong password.' };
        }
        const h = await hashPassword(password, user.salt);
        if (h !== user.passwordHash) {
          return { ok: false, error: 'Unknown username or wrong password.' };
        }
        set({ sessionUserId: user.id });
        return { ok: true };
      },

      logout: () => set({ sessionUserId: null }),

      setPreferredLanguages: codes => {
        const id = get().sessionUserId;
        if (!id || codes.length === 0) {
          return;
        }
        set(s => ({
          users: s.users.map(u =>
            u.id === id
              ? {
                  ...u,
                  preferredLanguages: [...codes],
                  languagesOnboarded: true,
                }
              : u,
          ),
        }));
      },
    }),
    {
      name: 'cineswipe-auth',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: s => ({
        users: s.users,
        sessionUserId: s.sessionUserId,
      }),
    },
  ),
);

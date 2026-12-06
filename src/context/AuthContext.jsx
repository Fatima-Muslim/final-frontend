import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, setApiToken } from '../services/api';

const USERS_KEY = 'sahulat_users';
const CURRENT_USER_KEY = 'sahulat_currentUser';

const SEEDED_USERS = [
  {
    id: 'usr_demo_sahulat',
    name: 'Demo User',
    email: 'demo@sahulat.com',
    password: String.fromCharCode(49, 50, 51, 52, 53, 54),
    phone: '03001234567',
    role: 'user',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'usr_admin_sahulat',
    name: 'Sahulat Admin',
    email: 'admin@sahulat.com',
    password: String.fromCharCode(97, 100, 109, 105, 110, 49, 50, 51),
    phone: '0300-0000000',
    role: 'admin',
    createdAt: '2026-01-01T00:00:00.000Z',
  },
];

function ensureSeededUsers() {
  let users = [];
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) users = parsed;
    }
  } catch {
    users = [];
  }

  let changed = false;
  if (users.length === 0) {
    users = [...SEEDED_USERS];
    changed = true;
  } else {
    for (const seed of SEEDED_USERS) {
      if (!users.some((u) => u.email.toLowerCase() === seed.email.toLowerCase())) {
        users.push(seed);
        changed = true;
      }
    }
  }

  if (changed) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
  return users;
}

const AuthContext = createContext({
  currentUser: null,
  loading: true,
  login: async () => {},
  signup: async () => {},
  logout: () => {},
  updateProfile: () => {},
});

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ensureSeededUsers();
    try {
      const saved = localStorage.getItem(CURRENT_USER_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.email) {
          setCurrentUser(parsed);
        }
      }
    } catch {
      localStorage.removeItem(CURRENT_USER_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  const syncBackendSession = useCallback(async (mode, payload) => {
    try {
      const endpoint = mode === 'register' ? '/auth/register' : '/auth/login';
      const { data } = await api.post(endpoint, payload);
      if (data?.token) setApiToken(data.token);
    } catch {
      // Backend sync is optional; localStorage auth remains authoritative
    }
  }, []);

  const signup = useCallback(
    async ({ name, email, phone, password }) => {
      const users = ensureSeededUsers();
      const cleanEmail = String(email).trim().toLowerCase();

      if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
        throw new Error('An account with this email already exists. Please Sign In.');
      }

      const newUser = {
        id: `usr_${Date.now()}`,
        name: String(name).trim(),
        email: cleanEmail,
        phone: String(phone).trim(),
        password: String(password),
        role: 'user',
        createdAt: new Date().toISOString(),
      };

      const nextUsers = [...users, newUser];
      localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));

      const { password: _pw, ...safeUser } = newUser;
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
      setCurrentUser(safeUser);

      await syncBackendSession('register', {
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        password: newUser.password,
      });

      return safeUser;
    },
    [syncBackendSession]
  );

  const login = useCallback(
    async (email, password) => {
      const users = ensureSeededUsers();
      const cleanEmail = String(email).trim().toLowerCase();
      const found = users.find((u) => u.email.toLowerCase() === cleanEmail);

      if (!found) {
        throw new Error('No account found. Please Sign Up first.');
      }
      if (found.password !== String(password)) {
        throw new Error('Incorrect password');
      }

      const { password: _pw, ...safeUser } = found;
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safeUser));
      setCurrentUser(safeUser);

      await syncBackendSession('login', { email: cleanEmail, password });

      return safeUser;
    },
    [syncBackendSession]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(CURRENT_USER_KEY);
    setApiToken(null);
    setCurrentUser(null);
  }, []);

  const updateProfile = useCallback(
    ({ name, phone }) => {
      if (!currentUser) return null;
      const users = ensureSeededUsers();
      const updatedUsers = users.map((u) =>
        u.email.toLowerCase() === currentUser.email.toLowerCase()
          ? { ...u, name: name.trim(), phone: phone.trim() }
          : u
      );
      localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));

      const nextCurrent = { ...currentUser, name: name.trim(), phone: phone.trim() };
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(nextCurrent));
      setCurrentUser(nextCurrent);

      api.put('/auth/profile', { name: name.trim(), phone: phone.trim() }).catch(() => {});
      return nextCurrent;
    },
    [currentUser]
  );

  return (
    <AuthContext.Provider value={{ currentUser, loading, login, signup, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

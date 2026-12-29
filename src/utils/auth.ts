import { UserAccount } from '../types';

const ACCOUNTS_KEY = 'aurora_accounts_registry_v1';
const SESSION_KEY = 'aurora_active_session_v1';

interface StoredAccountRecord extends UserAccount {
  passwordHash: string;
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}::${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash for non-secure contexts
  let hash = 0;
  const raw = `${salt}::${password}`;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 31 + raw.charCodeAt(i)) | 0;
  }
  return `fallback-${Math.abs(hash).toString(16)}`;
}

function loadRegistry(): StoredAccountRecord[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRegistry(records: StoredAccountRecord[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(records));
}

export function getSavedSession(): UserAccount | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserAccount;
    if (!parsed || !parsed.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveSession(account: UserAccount | null) {
  if (!account) {
    localStorage.removeItem(SESSION_KEY);
  } else {
    localStorage.setItem(SESSION_KEY, JSON.stringify(account));
  }
}

export function listSavedAccounts(): UserAccount[] {
  return loadRegistry().map(({ passwordHash: _ignored, ...pub }) => pub);
}

export async function registerAccount(
  name: string,
  email: string,
  password: string
): Promise<{ ok: true; account: UserAccount } | { ok: false; error: string }> {
  const cleanName = name.trim();
  const cleanEmail = email.trim().toLowerCase();

  if (cleanName.length < 1) {
    return { ok: false, error: 'Please enter your name.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }

  const registry = loadRegistry();
  if (registry.some((r) => r.email === cleanEmail)) {
    return {
      ok: false,
      error: 'An account with this email already exists. Try signing in instead.',
    };
  }

  const id = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const passwordHash = await hashPassword(password, cleanEmail);
  const record: StoredAccountRecord = {
    id,
    name: cleanName,
    email: cleanEmail,
    createdAt: Date.now(),
    passwordHash,
  };

  saveRegistry([...registry, record]);
  const publicAccount: UserAccount = {
    id: record.id,
    name: record.name,
    email: record.email,
    createdAt: record.createdAt,
  };
  saveSession(publicAccount);
  return { ok: true, account: publicAccount };
}

export async function authenticateAccount(
  email: string,
  password: string
): Promise<{ ok: true; account: UserAccount } | { ok: false; error: string }> {
  const cleanEmail = email.trim().toLowerCase();
  const registry = loadRegistry();
  const found = registry.find((r) => r.email === cleanEmail);

  if (!found) {
    return {
      ok: false,
      error: 'No account found for that email on this device. Create a new account first.',
    };
  }

  const candidateHash = await hashPassword(password, cleanEmail);
  if (candidateHash !== found.passwordHash) {
    return { ok: false, error: 'Incorrect password. Please try again.' };
  }

  const publicAccount: UserAccount = {
    id: found.id,
    name: found.name,
    email: found.email,
    createdAt: found.createdAt,
  };
  saveSession(publicAccount);
  return { ok: true, account: publicAccount };
}

export function getDemoAccount(): UserAccount {
  return {
    id: 'demo-showcase',
    name: 'Clayton (Demo)',
    email: 'demo@aurora.local',
    isDemo: true,
    createdAt: 0,
  };
}

export function getStorageKeyForUser(userId: string): string {
  return `aurora_planner_data_${userId}`;
}

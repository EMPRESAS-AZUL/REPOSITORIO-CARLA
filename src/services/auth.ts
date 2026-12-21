/**
 * Autenticação LOCAL (provisória).
 *
 * Guarda as contas no localStorage do navegador, com a senha em hash SHA-256.
 * Serve para desenvolver o fluxo de telas. Antes de ir para produção,
 * troque a implementação destas funções por um backend real
 * (ex.: Supabase Auth) mantendo a mesma interface.
 */

export type User = {
  id: string;
  email: string;
  name: string;
  createdAt: string;
  onboarded: boolean;
};

type StoredUser = User & { passwordHash: string };

const USERS_KEY = 'carla:users';
const SESSION_KEY = 'carla:session';

export class AuthError extends Error {}

async function hash(text: string) {
  const data = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function readUsers(): StoredUser[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function strip({ passwordHash: _p, ...u }: StoredUser): User {
  return u;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export async function signUp(email: string, password: string): Promise<User> {
  await wait(650);
  const e = email.trim().toLowerCase();
  if (!validateEmail(e)) throw new AuthError('Informe um e-mail válido.');
  if (password.length < 8) throw new AuthError('A senha precisa ter no mínimo 8 caracteres.');
  const users = readUsers();
  if (users.some((u) => u.email === e)) throw new AuthError('Já existe uma conta com este e-mail.');
  const user: StoredUser = {
    id: crypto.randomUUID(),
    email: e,
    name: e.split('@')[0],
    createdAt: new Date().toISOString(),
    onboarded: false,
    passwordHash: await hash(password),
  };
  writeUsers([...users, user]);
  localStorage.setItem(SESSION_KEY, user.id);
  return strip(user);
}

export async function signIn(email: string, password: string): Promise<User> {
  await wait(750);
  const e = email.trim().toLowerCase();
  if (!validateEmail(e)) throw new AuthError('Informe um e-mail válido.');
  const user = readUsers().find((u) => u.email === e);
  if (!user || user.passwordHash !== (await hash(password))) {
    throw new AuthError('E-mail ou senha incorretos.');
  }
  localStorage.setItem(SESSION_KEY, user.id);
  return strip(user);
}

export function currentUser(): User | null {
  const id = localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  const u = readUsers().find((x) => x.id === id);
  return u ? strip(u) : null;
}

export function updateUser(id: string, patch: Partial<Omit<User, 'id' | 'email'>>): User | null {
  const users = readUsers();
  const i = users.findIndex((u) => u.id === id);
  if (i < 0) return null;
  users[i] = { ...users[i], ...patch };
  writeUsers(users);
  return strip(users[i]);
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY);
}

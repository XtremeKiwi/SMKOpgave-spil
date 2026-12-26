import { ref } from 'vue'

export interface AuthUser {
  id: string
  email: string | null
  username: string
  school: string | null
  isAdmin: boolean
}

export interface AuthSession {
  token: string
  user: AuthUser
}

interface AuthResponse {
  token: string
  user: AuthUser
}

const sessionStorageKey = 'smk-art-hunt-auth-v1'
const apiBaseUrl = import.meta.env.VITE_API_URL || ''

function readStoredSession(): AuthSession | null {
  try {
    const storedValue = window.localStorage.getItem(sessionStorageKey)
    if (!storedValue) return null

    const session: unknown = JSON.parse(storedValue)
    if (
      typeof session === 'object' &&
      session !== null &&
      'token' in session &&
      typeof session.token === 'string' &&
      'user' in session &&
      typeof session.user === 'object' &&
      session.user !== null &&
      'id' in session.user &&
      typeof session.user.id === 'string' &&
      (!('email' in session.user) || typeof session.user.email === 'string' || session.user.email === null)
    ) {
      return session as AuthSession
    }
    return null
  } catch {
    return null
  }
}

export const authSession = ref<AuthSession | null>(readStoredSession())

export function saveAuthSession(session: AuthSession): void {
  window.localStorage.setItem(sessionStorageKey, JSON.stringify(session))
  authSession.value = session
}

export function clearAuthSession(): void {
  window.localStorage.removeItem(sessionStorageKey)
  authSession.value = null
}

export async function refreshAuthSession(): Promise<void> {
  const session = authSession.value
  if (!session) return

  const response = await fetch(`${apiBaseUrl}/api/auth/me`, {
    headers: { Authorization: `Bearer ${session.token}` }
  })
  const result = await response.json() as { user?: AuthUser; error?: string }
  if (!response.ok || !result.user) {
    if (response.status === 401) clearAuthSession()
    throw new Error(result.error || 'Kunne ikke kontrollere din konto.')
  }
  saveAuthSession({ ...session, user: result.user })
}

export async function authenticate(
  username: string,
  password: string,
  register: boolean,
  adminAccessRequested = false,
  profile?: Pick<AuthUser, 'username' | 'school'>
): Promise<AuthSession> {
  const endpoint = register ? '/api/auth/register' : '/api/auth/login'
  const response = await fetch(`${apiBaseUrl}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      password,
      ...(register
        ? { username, adminAccessRequested, ...profile }
        : { username })
    })
  })
  const result = await response.json() as AuthResponse & { error?: string; message?: string }
  if (!response.ok) {
    throw new Error(result.message || result.error || 'Kunne ikke logge ind.')
  }

  const session = { token: result.token, user: result.user }
  saveAuthSession(session)
  return session
}

export async function authenticatedRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const session = authSession.value
  if (!session) {
    throw new Error('Du skal logge ind for at gemme din fremgang.')
  }

  const headers = new Headers(init.headers)
  headers.set('Authorization', `Bearer ${session.token}`)
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${apiBaseUrl}${path}`, { ...init, headers })
  const result = await response.json() as { error?: string; message?: string } & T
  if (!response.ok) {
    if (response.status === 401) {
      clearAuthSession()
    }
    throw new Error(result.message || result.error || 'Anmodningen kunne ikke gennemføres.')
  }
  return result
}

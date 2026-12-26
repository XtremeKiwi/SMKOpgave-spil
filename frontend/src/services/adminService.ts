import { authenticatedRequest } from './authService'
import type { Artwork } from '../data/types'

export interface AdminUser {
  id: string
  email: string
  username: string
  school: string | null
  is_admin: boolean
  created_at: string
}

export interface AdminArtwork extends Artwork {
  points: number
}

export interface AdminAccessRequest {
  user_id: string
  status: string
  email: string
  username: string
  school: string | null
}

export interface AdminAchievement {
  id: string
  name: string
  description: string
  requirements: Record<string, unknown>
  points: number
  category: string
  iconPath: string | null
}

export interface Tournament {
  id: string
  title: string
  description: string | null
  start_date: string | null
  end_date: string | null
  max_participants: number | null
  prize_pool: number
}

export interface AdminEvent {
  id: string
  title: string
  description: string | null
  date_time: string | null
  tournament_id: string | null
}

const apiBaseUrl = import.meta.env.VITE_API_URL || ''

async function publicRequest<T>(path: string): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`)
  const result = await response.json() as { error?: string; message?: string } & T
  if (!response.ok) {
    throw new Error(result.message || result.error || 'Kunne ikke indlæse data.')
  }
  return result
}

export const fetchAdminArtworks = (): Promise<AdminArtwork[]> =>
  publicRequest('/api/artworks')

export const fetchAdminAchievements = (): Promise<AdminAchievement[]> =>
  publicRequest('/api/achievements')

export const fetchAdminTournaments = (): Promise<Tournament[]> =>
  publicRequest('/api/tournaments')

export const fetchAdminEvents = (): Promise<AdminEvent[]> =>
  publicRequest('/api/events')

export const fetchAdminUsers = (): Promise<AdminUser[]> =>
  authenticatedRequest('/api/admin/users')

export const fetchAdminRequests = (): Promise<AdminAccessRequest[]> =>
  authenticatedRequest('/api/admin/access-requests')

export function saveResource(
  path: string,
  id: string | null,
  payload: unknown
): Promise<unknown> {
  return authenticatedRequest(path + (id ? `/${encodeURIComponent(id)}` : ''), {
    method: id ? 'PUT' : 'POST',
    body: JSON.stringify(payload)
  })
}

export function deleteResource(path: string, id: string): Promise<{ message: string }> {
  return authenticatedRequest(`${path}/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function updateAdminUser(
  id: string,
  profile: Pick<AdminUser, 'username' | 'school'>
): Promise<AdminUser> {
  return authenticatedRequest(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(profile)
  })
}

export function createAdminUser(user: {
  password: string
  username: string
  school: string
}): Promise<AdminUser> {
  return authenticatedRequest('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify(user)
  })
}

export function deleteAdminUser(id: string): Promise<{ message: string }> {
  return authenticatedRequest(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  })
}

export function reviewAdminRequest(
  userId: string,
  decision: 'approve' | 'reject'
): Promise<{ userId: string; status: string }> {
  return authenticatedRequest(
    `/api/admin/access-requests/${encodeURIComponent(userId)}/${decision}`,
    { method: 'POST' }
  )
}

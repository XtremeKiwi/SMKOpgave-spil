import { authenticatedRequest } from './authService'

export interface UserProfile {
  id: string
  email?: string
  username: string
  school: string | null
  score: number
}

export function fetchMyProfile(): Promise<UserProfile> {
  return authenticatedRequest<UserProfile>('/api/users/me')
}

export function updateMyProfile(profile: Pick<UserProfile, 'username' | 'school'>): Promise<UserProfile> {
  return authenticatedRequest<UserProfile>('/api/users/me', {
    method: 'PUT',
    body: JSON.stringify(profile)
  })
}

export function fetchProfile(username: string): Promise<UserProfile> {
  return authenticatedRequest<UserProfile>(`/api/users/${encodeURIComponent(username)}`)
}

export function fetchFriends(): Promise<UserProfile[]> {
  return authenticatedRequest<UserProfile[]>('/api/friends')
}

export function addFriend(username: string): Promise<UserProfile> {
  return authenticatedRequest<UserProfile>('/api/friends', {
    method: 'POST',
    body: JSON.stringify({ username })
  })
}

export function fetchSchoolStandings(): Promise<Array<{
  school: string
  score: number
  participants: number
}>> {
  return fetch(`${import.meta.env.VITE_API_URL || ''}/api/tournaments/standings`).then(async (response) => {
    if (!response.ok) {
      throw new Error(`Failed to load school standings: ${response.status} ${response.statusText}`)
    }
    return response.json()
  })
}

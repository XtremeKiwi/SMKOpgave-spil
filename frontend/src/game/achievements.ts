import { authenticatedRequest } from '../services/authService'

export interface Achievement {
  id: string
  icon: string
  name: string
  description: string
  progress: string
  unlocked: boolean
}

export function fetchMyAchievements(): Promise<Achievement[]> {
  return authenticatedRequest<Achievement[]>('/api/achievements/me')
}

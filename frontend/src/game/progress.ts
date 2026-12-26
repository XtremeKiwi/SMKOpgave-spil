import { authenticatedRequest } from '../services/authService'

const legacyStorageKey = 'smk-art-hunt-progress-v1'

export interface ProgressState {
  collectedIds: string[]
  answeredIds: string[]
  firstTryCorrectIds: string[]
}

interface LegacyProgress extends ProgressState {
  version: 2
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function readLegacyProgress(value: unknown): LegacyProgress | null {
  if (Array.isArray(value) && isStringArray(value)) {
    const collectedIds = [...new Set(value)]
    return {
      version: 2,
      collectedIds,
      answeredIds: [...collectedIds],
      firstTryCorrectIds: []
    }
  }

  if (
    typeof value !== 'object' ||
    value === null ||
    !('version' in value) ||
    value.version !== 2 ||
    !('collectedIds' in value) ||
    !('answeredIds' in value) ||
    !('firstTryCorrectIds' in value) ||
    !isStringArray(value.collectedIds) ||
    !isStringArray(value.answeredIds) ||
    !isStringArray(value.firstTryCorrectIds)
  ) {
    return null
  }

  const collectedIds = [...new Set(value.collectedIds)]
  const answeredIds = [...new Set(value.answeredIds)]
  const firstTryCorrectIds = [...new Set(value.firstTryCorrectIds)]
  const answeredSet = new Set(answeredIds)
  const collectedSet = new Set(collectedIds)
  if (
    !collectedIds.every((id) => answeredSet.has(id)) ||
    !firstTryCorrectIds.every((id) => collectedSet.has(id))
  ) {
    return null
  }

  return { version: 2, collectedIds, answeredIds, firstTryCorrectIds }
}

export async function loadProgress(): Promise<ProgressState> {
  return authenticatedRequest<ProgressState>('/api/progress')
}

export async function recordAnswer(artworkId: string, isCorrect: boolean): Promise<ProgressState> {
  if (typeof artworkId !== 'string' || artworkId.trim() === '') {
    throw new Error('Cannot record an answer without an artwork ID.')
  }

  return authenticatedRequest<ProgressState>('/api/progress/answer', {
    method: 'POST',
    body: JSON.stringify({ artworkId, isCorrect })
  })
}

export async function importLegacyProgress(): Promise<ProgressState | null> {
  let storedValue: string | null
  try {
    storedValue = window.localStorage.getItem(legacyStorageKey)
  } catch {
    throw new Error('Browser storage is unavailable; existing progress could not be migrated.')
  }
  if (storedValue === null) {
    return null
  }

  let parsedValue: unknown
  try {
    parsedValue = JSON.parse(storedValue)
  } catch {
    throw new Error('Saved progress is not valid JSON and could not be migrated.')
  }

  const legacyProgress = readLegacyProgress(parsedValue)
  if (!legacyProgress) {
    throw new Error('Saved progress has an unsupported or inconsistent format.')
  }

  const progress = {
    collectedIds: legacyProgress.collectedIds,
    answeredIds: legacyProgress.answeredIds,
    firstTryCorrectIds: legacyProgress.firstTryCorrectIds
  }
  const imported = await authenticatedRequest<ProgressState>('/api/progress/import', {
    method: 'POST',
    body: JSON.stringify(progress)
  })
  try {
    window.localStorage.removeItem(legacyStorageKey)
  } catch {
    throw new Error('Progress was imported, but its old browser copy could not be removed.')
  }
  return imported
}

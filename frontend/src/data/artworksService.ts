import type { Artwork } from './types'

/**
 * Fetches all artworks from the backend API
 */
export async function fetchArtworks(): Promise<Artwork[]> {
  const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/artworks`)
  if (!response.ok) {
    throw new Error(`Failed to fetch artworks: ${response.status} ${response.statusText}`)
  }
  return response.json() as Promise<Artwork[]>
}

/**
 * Fetches a single artwork by ID from the backend API
 */
export async function fetchArtworkById(id: string): Promise<Artwork> {
  const response = await fetch(`${import.meta.env.VITE_API_URL || ''}/api/artworks/${encodeURIComponent(id)}`)
  if (!response.ok) {
    throw new Error(`Failed to fetch artwork ${id}: ${response.status} ${response.statusText}`)
  }
  return response.json() as Promise<Artwork>
}

export interface Artwork {
  id: string
  objectNumber: string
  title: string
  artist: string
  productionPeriod: string
  category: ArtworkCategory
  clue: string
  imageUrl: string
  imageAlt: string
  artworkSourceUrl: string
  metadataSourceUrl: string
  imageSourceUrl: string
  imageRights: {
    label: string
    url: string
    attribution: string
  }
  question: ArtworkQuestion
}

export interface ArtworkQuestion {
  prompt: string
  options: ArtworkQuestionOption[]
  correctOptionId: string
}

export interface ArtworkQuestionOption {
  id: string
  text: string
}

export type ArtworkCategory =
  | 'Portrætter'
  | 'Skulpturer og statuer'
  | 'Landskaber og steder'
  | 'Dyr'

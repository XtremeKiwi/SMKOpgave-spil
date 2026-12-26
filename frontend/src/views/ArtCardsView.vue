<script lang="ts">
import { defineComponent, onMounted, ref } from 'vue'
import type { Artwork } from '../data/types'
import { fetchArtworks } from '../data/artworksService'
import { loadProgress } from '../game/progress'
import { authSession } from '../services/authService'

export default defineComponent({
  name: 'ArtCardsView',
  setup() {
    const artworks = ref<Artwork[]>([])
    const collectedIds = ref<string[]>([])
    const loadError = ref('')
    const isAuthenticated = authSession

    // Pre-fetch external images before rendering to ensure they're cached
    async function prefetchImages(artworksList: Artwork[]) {
      const imageUrls = artworksList.map(a => a.imageSourceUrl).filter(Boolean)
      if (!imageUrls.length) return

      await Promise.all(imageUrls.map(url => {
        return new Promise<void>((resolve, reject) => {
          const img = new Image()
          img.onload = () => resolve()
          img.onerror = () => reject(new Error(`Failed to load image: ${url}`))
          img.src = url
        })
      }))
    }

    onMounted(async () => {
      try {
        artworks.value = await fetchArtworks()
        if (isAuthenticated.value) {
          const progress = await loadProgress()
          collectedIds.value = progress.collectedIds
        }
      } catch (error) {
        console.error('Failed to load art-hunt data:', error)
        loadError.value = 'Kunstværker eller fremgang kunne ikke indlæses. Prøv igen senere.'
      }
      if (artworks.value.length > 0) {
        await prefetchImages(artworks.value).catch((error: unknown) => {
          console.error('Failed to prefetch artwork images:', error)
        })
      }
    })

    const isCollected = (id: string) => collectedIds.value.includes(id)

    return {
      artworks,
      collectedIds,
      isCollected,
      isAuthenticated,
      loadError
    }
  }
})
</script>

<template>
  <section class="art-cards-page" aria-labelledby="art-cards-title">
    <h1 id="art-cards-title">Vælg et kunstværk</h1>
    <p class="schematic-note">
      Dette er en skematisk spiloversigt. Valgene viser ikke værkernes faktiske placering på museet.
    </p>
    <p v-if="!isAuthenticated" role="status">
      <RouterLink to="/login">Log ind</RouterLink> for at gemme din fremgang på din konto.
    </p>
    <p v-if="loadError" role="alert">{{ loadError }}</p>
    <p class="progress-summary">Point: {{ collectedIds.length }} / {{ artworks.length }}</p>

    <ol class="artwork-grid" aria-label="Spillets 15 kunstværksudfordringer">
      <li v-for="(artwork, index) in artworks" :key="artwork.id" class="artwork-card">
        <RouterLink
          class="artwork-card-link"
          :to="{ name: 'artwork-challenge', params: { id: artwork.id } }"
          :aria-label="`Udfordring ${index + 1}: ${artwork.title} af ${artwork.artist}`"
        >
          <span class="artwork-number" aria-hidden="true">{{ index + 1 }}</span>
          <img :src="artwork.imageSourceUrl" :alt="artwork.imageAlt" loading="lazy">
          <span class="artwork-card-details">
            <strong>{{ artwork.title }}</strong>
            <span>{{ artwork.artist }} · {{ artwork.productionPeriod }}</span>
            <span>{{ artwork.category }}</span>
            <span class="collection-status">
              {{ isCollected(artwork.id) ? 'Indsamlet' : 'Åbn udfordring' }}
            </span>
          </span>
        </RouterLink>
      </li>
    </ol>
  </section>
</template>

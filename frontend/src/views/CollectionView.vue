<script lang="ts">
import { defineComponent, ref, computed, onMounted } from 'vue'
import type { Artwork } from '../data/types'
import { fetchArtworks } from '../data/artworksService'
import { loadProgress } from '../game/progress'

export default defineComponent({
  name: 'CollectionView',
  setup() {
    const allArtworks = ref<Artwork[]>([])
    const collectedIds = ref<string[]>([])
    const error = ref('')
    const isLoading = ref(true)

    onMounted(async () => {
      try {
        const [artworks, progress] = await Promise.all([fetchArtworks(), loadProgress()])
        allArtworks.value = artworks
        collectedIds.value = progress.collectedIds
      } catch (loadError) {
        console.error('Failed to load collection:', loadError)
        error.value = 'Din samling kunne ikke indlæses. Prøv igen senere.'
      } finally {
        isLoading.value = false
      }
    })

    return {
      allArtworks,
      collectedIds,
      error,
      isLoading,
      collectedArtworks: computed(() => 
        allArtworks.value.filter((artwork) => collectedIds.value.includes(artwork.id))
      )
    }
  }
})
</script>

<template>
  <section class="collection-page" aria-labelledby="collection-title">
    <h1 id="collection-title">Min samling</h1>
    <p v-if="isLoading" role="status">Indlæser din samling…</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <p class="progress-summary" aria-live="polite">
      Point: {{ collectedIds.length }} · Fremgang: {{ collectedIds.length }} / {{ allArtworks.length }}
    </p>

    <p v-if="!isLoading && !error && collectedArtworks.length === 0">
      Din samling er tom. Besvar en udfordring rigtigt for at samle dit første værk.
    </p>

    <ul v-else-if="!isLoading && !error" class="collection-grid" aria-label="Indsamlede kunstværker">
      <li v-for="artwork in collectedArtworks" :key="artwork.id" class="artwork-card">
        <img :src="artwork.imageUrl" :alt="artwork.imageAlt" loading="lazy">
        <div class="artwork-card-details">
          <strong>{{ artwork.title }}</strong>
          <span>{{ artwork.artist }} · {{ artwork.productionPeriod }}</span>
          <span>{{ artwork.category }}</span>
          <a :href="artwork.artworkSourceUrl" target="_blank" rel="noreferrer">
            Kilde: SMK Open
          </a>
          <span>
            Billede og rettigheder:
            <a :href="artwork.imageRights.url" target="_blank" rel="noreferrer">
              {{ artwork.imageRights.label }}
            </a>
            · {{ artwork.imageRights.attribution }}
          </span>
        </div>
      </li>
    </ul>

    <RouterLink class="primary-action" to="/art-cards">Find flere værker</RouterLink>
  </section>
</template>

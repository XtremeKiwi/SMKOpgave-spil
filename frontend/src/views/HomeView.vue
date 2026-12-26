<script lang="ts">
import { defineComponent, onMounted, ref } from 'vue'
import Events from '../components/Events.vue'
import type { Artwork } from '../data/types'
import { fetchArtworks } from '../data/artworksService'
import { authSession } from '../services/authService'

export default defineComponent({
  name: 'HomeView',
  components: {
    Events
  },
  setup() {
    const featuredArtwork = ref<Artwork | null>(null)

    const artworkLoadError = ref('')

    onMounted(async () => {
      try {
        const artworks = await fetchArtworks()
        featuredArtwork.value = artworks[0] ?? null
      } catch (error) {
        console.error('Failed to load featured artwork:', error)
        artworkLoadError.value = 'Det fremhævede kunstværk kunne ikke indlæses.'
      }
    })

    return {
      gameName: 'Kunstjagt på SMK',
      featuredArtwork,
      artworkLoadError,
      isAuthenticated: authSession
    }
  }
})
</script>

<template>
  <section class="home-page" aria-labelledby="home-title">
    <div class="home-hero">
      <div class="home-hero__copy">
        <p class="eyebrow">SMK · Kunstjagt</p>
        <h1 id="home-title">{{ gameName }}</h1>
        <p class="home-hero__intro">Et lille spil om at gå på opdagelse i kunsten.</p>
        <div class="home-hero__actions">
          <template v-if="isAuthenticated">
            <RouterLink class="primary-action" to="/art-cards">Gå på kunstjagt</RouterLink>
            <RouterLink class="text-action" to="/collection">Se min samling <span aria-hidden="true">→</span></RouterLink>
          </template>
          <RouterLink v-else class="primary-action" to="/login">Log ind for at spille</RouterLink>
        </div>
        <p v-if="isAuthenticated" class="home-hero__note">15 kunstværker · Nye udfordringer hver dag</p>
        <p v-else class="home-hero__note">Log ind for at få adgang til spillets udfordringer og dagens opgaver.</p>
        <p v-if="artworkLoadError" role="status">{{ artworkLoadError }}</p>
      </div>
      <figure class="home-hero__artwork">
        <img
          v-if="featuredArtwork"
          :src="featuredArtwork.imageUrl"
          :alt="featuredArtwork.imageAlt"
        />
        <figcaption v-if="featuredArtwork">
          <span class="eyebrow">Et værk fra samlingen</span>
          <strong>{{ featuredArtwork.title }}</strong>
          <span>{{ featuredArtwork.artist }} · {{ featuredArtwork.productionPeriod }}</span>
        </figcaption>
      </figure>
    </div>
    <Events v-if="isAuthenticated" />
  </section>
</template>

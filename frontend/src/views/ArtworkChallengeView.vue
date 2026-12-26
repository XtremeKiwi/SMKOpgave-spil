<script lang="ts">
import { defineComponent, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import type { Artwork } from '../data/types'
import { fetchArtworkById, fetchArtworks } from '../data/artworksService'
import { loadProgress, recordAnswer } from '../game/progress'

export default defineComponent({
  name: 'ArtworkChallengeView',
  setup() {
    const route = useRoute()
    const collectedIds = ref<string[]>([])
    const selectedOptionId = ref('')
    const feedback = ref('')
    const feedbackIsCorrect = ref(false)
    const artwork = ref<Artwork | undefined>(undefined)
    const isLoading = ref(true)
    const isSubmitting = ref(false)

    onMounted(async () => {
      try {
        const id = route.params.id as string || ''
        if (id) {
          artwork.value = await fetchArtworkById(id)
        } else {
          const allArtworks = await fetchArtworks()
          artwork.value = allArtworks.find((a) => a.id === id)
        }
        const progress = await loadProgress()
        collectedIds.value = progress.collectedIds
      } catch (error) {
        console.error('Failed to load artwork:', error)
        feedback.value = 'Kunsten kunne ikke indlæses. Prøv igen.'
      } finally {
        isLoading.value = false
      }
    })

    const submitAnswer = async () => {
      if (!artwork.value || !selectedOptionId.value || isSubmitting.value) return

      const isCorrect = selectedOptionId.value === artwork.value.question.correctOptionId
      const alreadyCollected = collectedIds.value.includes(artwork.value.id)
      isSubmitting.value = true
      try {
        const progressState = await recordAnswer(artwork.value.id, isCorrect)
        collectedIds.value = progressState.collectedIds
      } catch (error) {
        console.error('Failed to save artwork answer:', error)
        feedback.value = 'Dit svar kunne ikke gemmes. Prøv igen.'
        feedbackIsCorrect.value = false
        return
      } finally {
        isSubmitting.value = false
      }

      if (!isCorrect) {
        feedback.value = 'Det er ikke det rigtige svar. Prøv igen.'
        feedbackIsCorrect.value = false
        return
      }

      feedback.value = alreadyCollected
        ? 'Rigtigt svar! Værket er allerede i din samling, så du får ikke et ekstra point.'
        : 'Rigtigt svar! Værket er føjet til din samling.'
      feedbackIsCorrect.value = true
    }

    return {
    artwork,
    isLoading,
    collectedIds,
    selectedOptionId,
    feedback,
    feedbackIsCorrect,
    isSubmitting,
    submitAnswer
  }
  }
})
</script>

<template>
  <section v-if="artwork && !isLoading" class="challenge-page" aria-labelledby="challenge-title">
    <RouterLink class="back-link" to="/art-cards">Tilbage til kunstkortene</RouterLink>
    <h1 id="challenge-title">{{ artwork.title }}</h1>
    <p>{{ artwork.category }}</p>
    <figure class="challenge-artwork">
      <img :src="artwork.imageUrl" :alt="artwork.imageAlt">
      <figcaption>
        <span>{{ artwork.artist }} · {{ artwork.productionPeriod }}</span>
        <a :href="artwork.artworkSourceUrl" target="_blank" rel="noreferrer">
          Se værket hos SMK Open
        </a>
        <span>
          Billede:
          <a :href="artwork.imageSourceUrl" target="_blank" rel="noreferrer">SMK</a>
          · {{ artwork.imageRights.attribution }}
          ·
          <a :href="artwork.imageRights.url" target="_blank" rel="noreferrer">
            {{ artwork.imageRights.label }}
          </a>
        </span>
      </figcaption>
    </figure>

    <p><strong>Ledetråd:</strong> {{ artwork.clue }}</p>
    <form class="question-form" @submit.prevent="submitAnswer">
      <fieldset>
        <legend>{{ artwork.question.prompt }}</legend>
        <label
          v-for="option in artwork.question.options"
          :key="option.id"
          class="answer-option"
        >
          <input
            v-model="selectedOptionId"
            type="radio"
            name="answer"
            :value="option.id"
          >
          <span>{{ option.text }}</span>
        </label>
      </fieldset>
      <button class="primary-action" type="submit" :disabled="!selectedOptionId || isSubmitting">
        Tjek svar
      </button>
      <p
        v-if="feedback"
        class="answer-feedback"
        :class="{ 'answer-feedback-correct': feedbackIsCorrect }"
        role="status"
        aria-live="polite"
      >
        {{ feedback }}
      </p>
    </form>

    <nav class="page-actions" aria-label="Videre navigation">
      <RouterLink to="/art-cards">Til kunstkortene</RouterLink>
      <RouterLink to="/collection">Til min samling</RouterLink>
      <RouterLink to="/achievements">Til Achievements</RouterLink>
    </nav>
  </section>

  <section v-else class="placeholder-page" aria-labelledby="not-found-title">
    <h1 id="not-found-title">Kunsten kunne ikke indlæses</h1>
    <p>Der opstod en fejl ved indlæsning af kunstværket.</p>
    <RouterLink to="/art-cards">Til kunstkortene</RouterLink>
  </section>
</template>

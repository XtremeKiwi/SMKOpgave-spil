<script lang="ts">
import { defineComponent, onMounted, ref } from 'vue'
import { fetchMyAchievements, type Achievement } from '../game/achievements'

export default defineComponent({
  name: 'AchievementsView',
  setup() {
    const achievements = ref<Achievement[]>([])
    const error = ref('')
    const isLoading = ref(true)

    onMounted(async () => {
      try {
        achievements.value = await fetchMyAchievements()
      } catch (loadError) {
        console.error('Failed to load achievements:', loadError)
        error.value = 'Achievements kunne ikke indlæses. Prøv igen senere.'
      } finally {
        isLoading.value = false
      }
    })

    return { achievements, error, isLoading }
  }
})
</script>

<template>
  <section class="achievements-page" aria-labelledby="achievements-title">
    <h1 id="achievements-title">Achievements</h1>
    <p v-if="isLoading" role="status">Indlæser achievements…</p>
    <p v-else-if="error" role="alert">{{ error }}</p>

    <ul v-else class="achievement-grid" aria-label="Alle Achievements">
      <li
        v-for="achievement in achievements"
        :key="achievement.id"
        class="achievement-card"
        :class="{ 'achievement-card-unlocked': achievement.unlocked }"
      >
        <img
          v-if="achievement.icon.startsWith('/images/achievement-images/')"
          class="achievement-icon achievement-icon--image"
          :src="achievement.icon"
          :alt="achievement.name"
        />
        <span v-else class="achievement-icon" aria-hidden="true">{{ achievement.icon }}</span>
        <div class="achievement-details">
          <h2>{{ achievement.name }}</h2>
          <p>{{ achievement.description }}</p>
          <p class="achievement-progress">Fremskridt: {{ achievement.progress }}</p>
          <strong
            class="achievement-status"
            :aria-label="achievement.unlocked ? 'Låst op' : 'Låst'"
          >
            {{ achievement.unlocked ? 'Låst op' : 'Låst' }}
          </strong>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { fetchSchoolStandings } from '../services/profileService'

interface SchoolStanding {
  school: string
  score: number
  participants: number
}

const rankedSchools = ref<SchoolStanding[]>([])
const error = ref('')
const isLoading = ref(true)

onMounted(async () => {
  try {
    rankedSchools.value = await fetchSchoolStandings()
  } catch (loadError) {
    console.error('Failed to load tournament standings:', loadError)
    error.value = 'Tournament standings could not be loaded.'
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <section class="tournament" aria-labelledby="tournament-title">
    <h2 id="tournament-title">School tournament standings</h2>
    <p v-if="isLoading" role="status">Loading tournament standings…</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <p v-else-if="rankedSchools.length === 0">School standings will appear when players join a school.</p>
    <ol v-else class="tournament__list">
      <li v-for="school in rankedSchools" :key="school.school">
        <span>{{ school.school }} ({{ school.participants }} players)</span>
        <strong>{{ school.score }} points</strong>
      </li>
    </ol>
  </section>
</template>

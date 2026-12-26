<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { fetchFriends, fetchMyProfile, type UserProfile } from '../services/profileService'

const profiles = ref<UserProfile[]>([])
const error = ref('')
const isLoading = ref(true)

onMounted(async () => {
  try {
    const [user, friends] = await Promise.all([fetchMyProfile(), fetchFriends()])
    profiles.value = [user, ...friends].sort((first, second) => second.score - first.score)
  } catch (loadError) {
    console.error('Failed to load leaderboard:', loadError)
    error.value = 'Leaderboard kunne ikke indlæses.'
  } finally {
    isLoading.value = false
  }
})

const totalPoints = computed(() =>
  profiles.value.reduce((total, profile) => total + profile.score, 0)
)

function placeLabel(index: number): string {
  const place = index + 1
  if (place === 1) return '1st'
  if (place === 2) return '2nd'
  if (place === 3) return '3rd'
  return `${place}th`
}
</script>

<template>
  <section class="leaderboard" aria-labelledby="leaderboard-title">
    <h2 id="leaderboard-title">Leaderboard</h2>
    <p v-if="isLoading" role="status">Indlæser leaderboard…</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <p class="leaderboard__total">Total points: <strong>{{ totalPoints }}</strong></p>
    <p v-if="!isLoading && !error && profiles.length === 0">No players yet.</p>
    <ol v-else-if="!isLoading && !error" class="leaderboard__list">
      <li v-for="(profile, index) in profiles" :key="profile.id">
        <span class="leaderboard__place">{{ placeLabel(index) }} place</span>
        <span class="leaderboard__name">{{ profile.username }}</span>
        <strong>{{ profile.score }} points</strong>
      </li>
    </ol>
  </section>
</template>

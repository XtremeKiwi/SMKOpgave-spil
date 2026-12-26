<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { fetchProfile, type UserProfile } from '../services/profileService'

defineOptions({ name: 'Friends' })

const route = useRoute()
const profile = ref<UserProfile | null>(null)
const isLoading = ref(true)
const error = ref('')

onMounted(async () => {
  const username = route.params.username
  if (typeof username !== 'string') {
    error.value = 'Friend profile not found.'
    isLoading.value = false
    return
  }

  try {
    profile.value = await fetchProfile(username)
  } catch (loadError) {
    console.error('Failed to load friend profile:', loadError)
    error.value = 'Friend profile could not be loaded.'
  } finally {
    isLoading.value = false
  }
})
</script>

<template>
  <section class="friend-page" aria-labelledby="friend-page-title">
    <p v-if="isLoading" role="status">Loading profile…</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <template v-else-if="profile">
      <h1 id="friend-page-title">{{ profile.username }}'s profile</h1>
      <article class="friend-profile">
        <div class="friend-profile__information">
          <h2 class="friend-profile__name">{{ profile.username }}</h2>
          <dl class="friend-profile__details">
            <div>
              <dt>School</dt>
              <dd>{{ profile.school || 'Not set' }}</dd>
            </div>
            <div>
              <dt>Score</dt>
              <dd>{{ profile.score }}</dd>
            </div>
          </dl>
        </div>
      </article>
    </template>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { fetchMyProfile, updateMyProfile, type UserProfile } from '../services/profileService'

defineOptions({
  name: 'UserProfile'
})

const profile = ref<UserProfile | null>(null)
const username = ref('')
const school = ref('')
const isLoading = ref(true)
const isSaving = ref(false)
const error = ref('')
const notice = ref('')

onMounted(loadProfile)

async function loadProfile(): Promise<void> {
  try {
    profile.value = await fetchMyProfile()
    username.value = profile.value.username
    school.value = profile.value.school || ''
  } catch (loadError) {
    console.error('Failed to load user profile:', loadError)
    error.value = 'Din profil kunne ikke indlæses.'
  } finally {
    isLoading.value = false
  }
}

async function saveProfile(): Promise<void> {
  isSaving.value = true
  error.value = ''
  notice.value = ''
  try {
    profile.value = await updateMyProfile({ username: username.value, school: school.value })
    notice.value = 'Din profil er gemt.'
  } catch (saveError) {
    console.error('Failed to save user profile:', saveError)
    error.value = saveError instanceof Error ? saveError.message : 'Din profil kunne ikke gemmes.'
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <section class="user-profile" aria-label="User profile">
    <p v-if="isLoading" role="status">Indlæser profil…</p>
    <p v-else-if="error && !profile" role="alert">{{ error }}</p>
    <template v-else-if="profile">
      <div class="user-profile__information">
        <h2 class="user-profile__name">{{ profile.username }}</h2>
        <p>{{ profile.score }} points</p>
        <form class="auth-form" @submit.prevent="saveProfile">
          <label>
            Username
            <input v-model="username" type="text" maxlength="50" required>
          </label>
          <label>
            School
            <input v-model="school" type="text" maxlength="255" required>
          </label>
          <button class="primary-action" type="submit" :disabled="isSaving">
            {{ isSaving ? 'Gemmer…' : 'Gem profil' }}
          </button>
        </form>
        <p v-if="notice" role="status">{{ notice }}</p>
        <p v-if="error" role="alert">{{ error }}</p>
      </div>
    </template>
  </section>
</template>

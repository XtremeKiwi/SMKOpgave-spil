<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { authSession, authenticate } from '../services/authService'
import { importLegacyProgress } from '../game/progress'

const isRegistering = ref(false)
const password = ref('')
const username = ref('')
const school = ref('')
const adminAccessRequested = ref(false)
const error = ref('')
const isSubmitting = ref(false)
const route = useRoute()
const router = useRouter()
const redirectTarget = typeof route.query.redirect === 'string' ? route.query.redirect : '/collection'

async function submit(): Promise<void> {
  isSubmitting.value = true
  error.value = ''
  try {
    await authenticate(
      username.value,
      password.value,
      isRegistering.value,
      adminAccessRequested.value,
      { username: username.value, school: school.value }
    )
    try {
      await importLegacyProgress()
    } catch (migrationError) {
      console.error('Failed to import locally stored progress:', migrationError)
      error.value = 'Du er logget ind, men tidligere fremgang kunne ikke overføres.'
      return
    }
    await router.replace(redirectTarget)
  } catch (submitError) {
    error.value = submitError instanceof Error ? submitError.message : 'Kunne ikke logge ind.'
  } finally {
    isSubmitting.value = false
  }
}

async function retryProgressImport(): Promise<void> {
  isSubmitting.value = true
  try {
    await importLegacyProgress()
    await router.replace(redirectTarget)
  } catch (migrationError) {
    console.error('Failed to import locally stored progress:', migrationError)
    error.value = 'Overførslen mislykkedes. Din gemte fremgang er stadig bevaret i browseren.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <section class="auth-page" aria-labelledby="auth-title">
    <h1 id="auth-title">{{ isRegistering ? 'Opret konto' : 'Log ind' }}</h1>
    <p>Log ind for at gemme din kunstjagt og dine achievements på din konto.</p>
    <form class="auth-form" @submit.prevent="submit">
      <label>
        Username
        <input v-model="username" type="text" autocomplete="username" maxlength="50" required>
      </label>
      <label v-if="isRegistering">
        School
        <input v-model="school" type="text" autocomplete="organization" maxlength="255" required>
      </label>
      <label>
        Adgangskode
        <input
          v-model="password"
          type="password"
          :autocomplete="isRegistering ? 'new-password' : 'current-password'"
          required
        >
      </label>
      <label v-if="isRegistering" class="auth-admin-request">
        <input v-model="adminAccessRequested" type="checkbox">
        <span>
          Request admin access
          <small>This sends a request only; it does not grant admin access.</small>
        </span>
      </label>
      <button class="primary-action" type="submit" :disabled="isSubmitting">
        {{ isSubmitting ? 'Vent venligst…' : isRegistering ? 'Opret konto' : 'Log ind' }}
      </button>
    </form>
    <p v-if="error" role="alert">{{ error }}</p>
    <div v-if="authSession && error" class="auth-form">
      <button class="primary-action" type="button" :disabled="isSubmitting" @click="retryProgressImport">
        Prøv overførslen igen
      </button>
      <RouterLink :to="redirectTarget">Fortsæt uden overførsel</RouterLink>
    </div>
    <button class="text-action" type="button" @click="isRegistering = !isRegistering">
      {{ isRegistering ? 'Har du allerede en konto? Log ind' : 'Opret en konto' }}
    </button>
  </section>
</template>

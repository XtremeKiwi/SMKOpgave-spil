<script lang="ts">
import { defineComponent, ref } from 'vue'
import { useRouter } from 'vue-router'
import { authSession, clearAuthSession } from '../services/authService'

type Theme = 'light' | 'dark'

const themeStorageKey = 'smk-art-hunt-theme'

export default defineComponent({
  name: 'Header',
  setup() {
    const router = useRouter()
    const storedTheme = window.localStorage.getItem(themeStorageKey)
    const theme = ref<Theme>(storedTheme === 'dark' ? 'dark' : 'light')

    document.documentElement.dataset.theme = theme.value

    function toggleTheme() {
      const nextTheme = theme.value === 'dark' ? 'light' : 'dark'
      window.localStorage.setItem(themeStorageKey, nextTheme)
      theme.value = nextTheme
      document.documentElement.dataset.theme = nextTheme
    }

    function logout() {
      clearAuthSession()
      void router.replace({ name: 'home' })
    }

    return {
      theme,
      toggleTheme,
      authSession,
      logout
    }
  }
})
</script>

<template>
  <header class="site-header">
    <div class="site-header__inner">
      <RouterLink class="site-brand" to="/" aria-label="SMK Art Hunt – startside">
        <img src="/brand/smk-logo.svg" alt="" width="92" height="30">
        <span class="site-brand__name">Art Hunt</span>
      </RouterLink>
      <div class="site-header__tools">
        <nav class="site-navigation" aria-label="Hovednavigation">
          <RouterLink to="/">Start</RouterLink>
          <template v-if="authSession">
            <RouterLink to="/art-cards">Kunstkort</RouterLink>
            <RouterLink to="/collection">Min samling</RouterLink>
            <RouterLink to="/achievements">Achievements</RouterLink>
            <RouterLink to="/my-profile">Min profil</RouterLink>
            <RouterLink to="/scoreboard">Scoreboard</RouterLink>
            <RouterLink v-if="authSession.user.isAdmin" to="/admin">Admin</RouterLink>
          </template>
          <RouterLink v-if="!authSession" to="/login">Log ind</RouterLink>
        </nav>
        <button v-if="authSession" class="theme-toggle" type="button" @click="logout">
          Log ud
        </button>
        <button
          class="theme-toggle"
          type="button"
          :aria-label="theme === 'dark' ? 'Skift til lyst tema' : 'Skift til mørkt tema'"
          :aria-pressed="theme === 'dark'"
          @click="toggleTheme"
        >
          {{ theme === 'dark' ? 'Lyst tema' : 'Mørkt tema' }}
        </button>
      </div>
    </div>
  </header>
</template>

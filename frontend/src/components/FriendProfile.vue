<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { addFriend, fetchFriends, type UserProfile } from '../services/profileService'

defineOptions({
  name: 'FriendProfile'
})

const friends = ref<UserProfile[]>([])
const username = ref('')
const isLoading = ref(true)
const error = ref('')
const isAdding = ref(false)

onMounted(loadFriends)

async function loadFriends(): Promise<void> {
  try {
    friends.value = await fetchFriends()
  } catch (loadError) {
    console.error('Failed to load friends:', loadError)
    error.value = 'Dine venner kunne ikke indlæses.'
  } finally {
    isLoading.value = false
  }
}

async function submitFriend(): Promise<void> {
  isAdding.value = true
  error.value = ''
  try {
    const newFriend = await addFriend(username.value)
    if (!friends.value.some((friend) => friend.id === newFriend.id)) {
      friends.value.push(newFriend)
      friends.value.sort((first, second) => first.username.localeCompare(second.username))
    }
    username.value = ''
  } catch (addError) {
    console.error('Failed to add friend:', addError)
    error.value = addError instanceof Error ? addError.message : 'Kunne ikke tilføje vennen.'
  } finally {
    isAdding.value = false
  }
}
</script>

<template>
  <section class="friend-profiles" aria-labelledby="friend-profiles-title">
    <h2 id="friend-profiles-title">Friends</h2>
    <form class="auth-form" @submit.prevent="submitFriend">
      <label>
        Add a friend by username
        <input v-model="username" type="text" maxlength="50" required>
      </label>
      <button class="primary-action" type="submit" :disabled="isAdding">
        {{ isAdding ? 'Tilføjer…' : 'Tilføj ven' }}
      </button>
    </form>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="isLoading" role="status">Indlæser venner…</p>
    <p v-else-if="friends.length === 0">Du har ikke tilføjet nogen venner endnu.</p>
    <div class="friend-profiles__list">
      <RouterLink
        v-for="profile in friends"
        :key="profile.id"
        class="friend-profile-link"
        :to="{ name: 'friend-profile', params: { username: profile.username } }"
      >
        <article class="friend-profile">
          <h3 class="friend-profile__name">{{ profile.username }}</h3>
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
        </article>
      </RouterLink>
    </div>
  </section>
</template>

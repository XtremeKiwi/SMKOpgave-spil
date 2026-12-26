<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import {
  createAdminUser,
  deleteAdminUser,
  deleteResource,
  fetchAdminAchievements,
  fetchAdminArtworks,
  fetchAdminEvents,
  fetchAdminRequests,
  fetchAdminTournaments,
  fetchAdminUsers,
  reviewAdminRequest,
  saveResource,
  updateAdminUser,
  type AdminAccessRequest,
  type AdminAchievement,
  type AdminArtwork,
  type AdminEvent,
  type AdminUser,
  type Tournament
} from '../services/adminService'

type AdminSection = 'artworks' | 'achievements' | 'tournaments' | 'events' | 'users' | 'requests'

const sections: Array<{ id: AdminSection; label: string }> = [
  { id: 'artworks', label: 'Kunstværker' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'tournaments', label: 'Turneringer' },
  { id: 'events', label: 'Events' },
  { id: 'users', label: 'Brugere' },
  { id: 'requests', label: 'Adminanmodninger' }
]

const activeSection = ref<AdminSection>('artworks')
const artworks = ref<AdminArtwork[]>([])
const achievements = ref<AdminAchievement[]>([])
const tournaments = ref<Tournament[]>([])
const events = ref<AdminEvent[]>([])
const users = ref<AdminUser[]>([])
const requests = ref<AdminAccessRequest[]>([])
const selectedId = ref<string | null>(null)
const isLoading = ref(false)
const isSaving = ref(false)
const error = ref('')
const notice = ref('')

const artworkDraft = reactive({
  title: '',
  artist: '',
  productionPeriod: '',
  category: '',
  clue: '',
  imageUrl: '',
  imageSourceUrl: '',
  metadataSourceUrl: '',
  objectNumber: '',
  points: 10,
  questionPrompt: '',
  correctOptionId: '',
  questionOptions: '[\n  { "id": "a", "text": "" },\n  { "id": "b", "text": "" }\n]',
  imageRights: '{\n  "label": "",\n  "url": "",\n  "attribution": ""\n}'
})
const achievementDraft = reactive({
  name: '',
  description: '',
  requirements: '{\n  "type": "any_category_collected",\n  "target": 3\n}',
  points: 0,
  category: '',
  iconPath: ''
})
const tournamentDraft = reactive({
  title: '',
  description: '',
  startDate: '',
  endDate: '',
  maxParticipants: '',
  prizePool: '0'
})
const eventDraft = reactive({
  title: '',
  description: '',
  dateTime: '',
  tournamentId: ''
})
const userDraft = reactive({
  password: '',
  username: '',
  school: ''
})

const resourcePaths: Record<Exclude<AdminSection, 'users' | 'requests'>, string> = {
  artworks: '/api/artworks',
  achievements: '/api/achievements',
  tournaments: '/api/tournaments',
  events: '/api/events'
}

function resetEditor(): void {
  selectedId.value = null
  Object.assign(artworkDraft, {
    title: '', artist: '', productionPeriod: '', category: '', clue: '', imageUrl: '',
    imageSourceUrl: '', metadataSourceUrl: '', objectNumber: '', points: 10,
    questionPrompt: '', correctOptionId: '',
    questionOptions: '[\n  { "id": "a", "text": "" },\n  { "id": "b", "text": "" }\n]',
    imageRights: '{\n  "label": "",\n  "url": "",\n  "attribution": ""\n}'
  })
  Object.assign(achievementDraft, {
    name: '', description: '',
    requirements: '{\n  "type": "any_category_collected",\n  "target": 3\n}',
    points: 0, category: '', iconPath: ''
  })
  Object.assign(tournamentDraft, {
    title: '', description: '', startDate: '', endDate: '', maxParticipants: '', prizePool: '0'
  })
  Object.assign(eventDraft, { title: '', description: '', dateTime: '', tournamentId: '' })
  Object.assign(userDraft, { password: '', username: '', school: '' })
}

async function loadActiveSection(): Promise<void> {
  isLoading.value = true
  error.value = ''
  try {
    switch (activeSection.value) {
      case 'artworks':
        artworks.value = await fetchAdminArtworks()
        break
      case 'achievements':
        achievements.value = await fetchAdminAchievements()
        break
      case 'tournaments':
        tournaments.value = await fetchAdminTournaments()
        break
      case 'events':
        events.value = await fetchAdminEvents()
        break
      case 'users':
        users.value = await fetchAdminUsers()
        break
      case 'requests':
        requests.value = await fetchAdminRequests()
        break
    }
  } catch (loadError) {
    error.value = loadError instanceof Error ? loadError.message : 'Kunne ikke indlæse data.'
  } finally {
    isLoading.value = false
  }
}

function selectSection(section: AdminSection): void {
  activeSection.value = section
  resetEditor()
  notice.value = ''
  void loadActiveSection()
}

function startNew(): void {
  resetEditor()
  error.value = ''
  notice.value = ''
}

function editArtwork(artwork: AdminArtwork): void {
  resetEditor()
  selectedId.value = artwork.id
  Object.assign(artworkDraft, {
    title: artwork.title,
    artist: artwork.artist,
    productionPeriod: artwork.productionPeriod,
    category: artwork.category,
    clue: artwork.clue,
    imageUrl: artwork.imageUrl,
    imageSourceUrl: artwork.imageSourceUrl,
    metadataSourceUrl: artwork.metadataSourceUrl,
    objectNumber: artwork.objectNumber,
    points: artwork.points ?? 10,
    questionPrompt: artwork.question.prompt,
    correctOptionId: artwork.question.correctOptionId,
    questionOptions: JSON.stringify(artwork.question.options, null, 2),
    imageRights: JSON.stringify(artwork.imageRights, null, 2)
  })
}

function editAchievement(achievement: AdminAchievement): void {
  resetEditor()
  selectedId.value = achievement.id
  Object.assign(achievementDraft, {
    name: achievement.name,
    description: achievement.description,
    requirements: JSON.stringify(achievement.requirements, null, 2),
    points: achievement.points,
    category: achievement.category,
    iconPath: achievement.iconPath || ''
  })
}

function formatDateInput(value: string | null): string {
  return value ? value.replace(' ', 'T').slice(0, 16) : ''
}

function editTournament(tournament: Tournament): void {
  resetEditor()
  selectedId.value = tournament.id
  Object.assign(tournamentDraft, {
    title: tournament.title,
    description: tournament.description || '',
    startDate: formatDateInput(tournament.start_date),
    endDate: formatDateInput(tournament.end_date),
    maxParticipants: tournament.max_participants?.toString() || '',
    prizePool: tournament.prize_pool?.toString() || '0'
  })
}

function editEvent(event: AdminEvent): void {
  resetEditor()
  selectedId.value = event.id
  Object.assign(eventDraft, {
    title: event.title,
    description: event.description || '',
    dateTime: formatDateInput(event.date_time),
    tournamentId: event.tournament_id || ''
  })
}

function editUser(user: AdminUser): void {
  resetEditor()
  selectedId.value = user.id
  Object.assign(userDraft, {
    password: '',
    username: user.username,
    school: user.school || ''
  })
}

function datetimeValue(value: string): string | null {
  return value ? `${value.replace('T', ' ')}:00` : null
}

async function saveCurrent(): Promise<void> {
  error.value = ''
  notice.value = ''
  isSaving.value = true
  try {
    if (activeSection.value === 'artworks') {
      const payload = {
        ...artworkDraft,
        questionOptions: JSON.parse(artworkDraft.questionOptions),
        imageRights: JSON.parse(artworkDraft.imageRights)
      }
      await saveResource(resourcePaths.artworks, selectedId.value, payload)
    } else if (activeSection.value === 'achievements') {
      const payload = {
        ...achievementDraft,
        requirements: JSON.parse(achievementDraft.requirements),
        iconPath: achievementDraft.iconPath || null
      }
      await saveResource(resourcePaths.achievements, selectedId.value, payload)
    } else if (activeSection.value === 'tournaments') {
      await saveResource(resourcePaths.tournaments, selectedId.value, {
        ...tournamentDraft,
        startDate: datetimeValue(tournamentDraft.startDate),
        endDate: datetimeValue(tournamentDraft.endDate),
        maxParticipants: tournamentDraft.maxParticipants
          ? Number(tournamentDraft.maxParticipants)
          : null,
        prizePool: Number(tournamentDraft.prizePool)
      })
    } else if (activeSection.value === 'events') {
      await saveResource(resourcePaths.events, selectedId.value, {
        ...eventDraft,
        dateTime: datetimeValue(eventDraft.dateTime),
        tournamentId: eventDraft.tournamentId || null
      })
    } else if (activeSection.value === 'users') {
      if (selectedId.value) {
        await updateAdminUser(selectedId.value, {
          username: userDraft.username,
          school: userDraft.school
        })
      } else {
        await createAdminUser({
          password: userDraft.password,
          username: userDraft.username,
          school: userDraft.school
        })
      }
    }
    notice.value = selectedId.value ? 'Ændringerne er gemt.' : 'Elementet er oprettet.'
    resetEditor()
    await loadActiveSection()
  } catch (saveError) {
    error.value = saveError instanceof Error ? saveError.message : 'Kunne ikke gemme ændringerne.'
  } finally {
    isSaving.value = false
  }
}

async function removeCurrent(id: string): Promise<void> {
  if (!window.confirm('Er du sikker på, at du vil slette dette element?')) return
  error.value = ''
  notice.value = ''
  try {
    if (activeSection.value === 'users') {
      await deleteAdminUser(id)
    } else if (activeSection.value !== 'requests') {
      await deleteResource(resourcePaths[activeSection.value], id)
    }
    notice.value = 'Elementet er slettet.'
    if (selectedId.value === id) resetEditor()
    await loadActiveSection()
  } catch (deleteError) {
    error.value = deleteError instanceof Error ? deleteError.message : 'Kunne ikke slette elementet.'
  }
}

async function reviewRequest(userId: string, decision: 'approve' | 'reject'): Promise<void> {
  error.value = ''
  notice.value = ''
  try {
    const result = await reviewAdminRequest(userId, decision)
    notice.value = result.status === 'approved'
      ? 'Adminadgang er givet.'
      : 'Anmodningen er afvist.'
    await loadActiveSection()
  } catch (reviewError) {
    error.value = reviewError instanceof Error ? reviewError.message : 'Anmodningen kunne ikke behandles.'
  }
}

onMounted(loadActiveSection)
</script>

<template>
  <section class="admin-page" aria-labelledby="admin-title">
    <p class="eyebrow">Administration</p>
    <h1 id="admin-title">Admin</h1>
    <p>Administrér indhold og brugere. Sletning af brugerdata kan ikke fortrydes.</p>

    <nav class="admin-tabs" aria-label="Administrationsområder">
      <button
        v-for="section in sections"
        :key="section.id"
        type="button"
        :aria-pressed="activeSection === section.id"
        @click="selectSection(section.id)"
      >
        {{ section.label }}
      </button>
    </nav>

    <p v-if="error" class="admin-message admin-message--error" role="alert">{{ error }}</p>
    <p v-if="notice" class="admin-message" role="status">{{ notice }}</p>
    <p v-if="isLoading" role="status">Indlæser…</p>

    <section v-if="activeSection === 'artworks'" class="admin-section" aria-labelledby="artworks-heading">
      <div class="admin-section__heading">
        <h2 id="artworks-heading">Kunstværker</h2>
        <button type="button" class="primary-action" @click="startNew">Opret kunstværk</button>
      </div>
      <form class="admin-form" @submit.prevent="saveCurrent">
        <h3>{{ selectedId ? 'Redigér kunstværk' : 'Nyt kunstværk' }}</h3>
        <label>Titel<input v-model="artworkDraft.title" required></label>
        <label>Kunstner<input v-model="artworkDraft.artist"></label>
        <label>Periode<input v-model="artworkDraft.productionPeriod"></label>
        <label>Kategori<input v-model="artworkDraft.category" required></label>
        <label>Ledetråd<textarea v-model="artworkDraft.clue" rows="2"></textarea></label>
        <label>Spørgsmål<textarea v-model="artworkDraft.questionPrompt" required rows="2"></textarea></label>
        <label>Point<input v-model.number="artworkDraft.points" type="number" min="0" required></label>
        <label>Rigtigt svar (options-id)<input v-model="artworkDraft.correctOptionId"></label>
        <label>Svarmuligheder (JSON)<textarea v-model="artworkDraft.questionOptions" rows="6" required></textarea></label>
        <label>SMK objektnummer<input v-model="artworkDraft.objectNumber"></label>
        <label>Billedets URL<input v-model="artworkDraft.imageUrl"></label>
        <label>Billedkilde URL<input v-model="artworkDraft.imageSourceUrl"></label>
        <label>Metadata-kilde URL<input v-model="artworkDraft.metadataSourceUrl"></label>
        <label>Billedrettigheder (JSON)<textarea v-model="artworkDraft.imageRights" rows="4" required></textarea></label>
        <div class="admin-form__actions">
          <button class="primary-action" type="submit" :disabled="isSaving">
            {{ isSaving ? 'Gemmer…' : 'Gem kunstværk' }}
          </button>
          <button v-if="selectedId" type="button" @click="startNew">Annuller</button>
        </div>
      </form>
      <ul class="admin-list">
        <li v-for="artwork in artworks" :key="artwork.id" class="admin-list__item">
          <div><strong>{{ artwork.title || artwork.id }}</strong><span>{{ artwork.artist }} · {{ artwork.category }}</span></div>
          <div class="admin-item-actions">
            <button type="button" @click="editArtwork(artwork)">Redigér</button>
            <button type="button" @click="removeCurrent(artwork.id)">Slet</button>
          </div>
        </li>
      </ul>
    </section>

    <section v-else-if="activeSection === 'achievements'" class="admin-section" aria-labelledby="achievements-heading">
      <div class="admin-section__heading">
        <h2 id="achievements-heading">Achievements</h2>
        <button type="button" class="primary-action" @click="startNew">Opret achievement</button>
      </div>
      <form class="admin-form" @submit.prevent="saveCurrent">
        <h3>{{ selectedId ? 'Redigér achievement' : 'Nyt achievement' }}</h3>
        <label>Navn<input v-model="achievementDraft.name" required></label>
        <label>Beskrivelse<textarea v-model="achievementDraft.description" required rows="2"></textarea></label>
        <label>Krav (JSON)<textarea v-model="achievementDraft.requirements" required rows="5"></textarea></label>
        <label>Point<input v-model.number="achievementDraft.points" type="number" min="0" required></label>
        <label>Kategori<input v-model="achievementDraft.category" required></label>
        <label>Ikonsti<input v-model="achievementDraft.iconPath"></label>
        <div class="admin-form__actions">
          <button class="primary-action" type="submit" :disabled="isSaving">Gem achievement</button>
          <button v-if="selectedId" type="button" @click="startNew">Annuller</button>
        </div>
      </form>
      <ul class="admin-list">
        <li v-for="achievement in achievements" :key="achievement.id" class="admin-list__item">
          <div><strong>{{ achievement.name }}</strong><span>{{ achievement.category }} · {{ achievement.points }} point</span></div>
          <div class="admin-item-actions">
            <button type="button" @click="editAchievement(achievement)">Redigér</button>
            <button type="button" @click="removeCurrent(achievement.id)">Slet</button>
          </div>
        </li>
      </ul>
    </section>

    <section v-else-if="activeSection === 'tournaments'" class="admin-section" aria-labelledby="tournaments-heading">
      <div class="admin-section__heading">
        <h2 id="tournaments-heading">Turneringer</h2>
        <button type="button" class="primary-action" @click="startNew">Opret turnering</button>
      </div>
      <form class="admin-form" @submit.prevent="saveCurrent">
        <h3>{{ selectedId ? 'Redigér turnering' : 'Ny turnering' }}</h3>
        <label>Titel<input v-model="tournamentDraft.title" required></label>
        <label>Beskrivelse<textarea v-model="tournamentDraft.description" rows="2"></textarea></label>
        <label>Start<input v-model="tournamentDraft.startDate" type="datetime-local"></label>
        <label>Slut<input v-model="tournamentDraft.endDate" type="datetime-local"></label>
        <label>Maks. deltagere<input v-model="tournamentDraft.maxParticipants" type="number" min="1"></label>
        <label>Præmiepulje<input v-model="tournamentDraft.prizePool" type="number" min="0" step="0.01"></label>
        <div class="admin-form__actions">
          <button class="primary-action" type="submit" :disabled="isSaving">Gem turnering</button>
          <button v-if="selectedId" type="button" @click="startNew">Annuller</button>
        </div>
      </form>
      <ul class="admin-list">
        <li v-for="tournament in tournaments" :key="tournament.id" class="admin-list__item">
          <div><strong>{{ tournament.title }}</strong><span>{{ tournament.start_date || 'Ingen startdato' }}</span></div>
          <div class="admin-item-actions">
            <button type="button" @click="editTournament(tournament)">Redigér</button>
            <button type="button" @click="removeCurrent(tournament.id)">Slet</button>
          </div>
        </li>
      </ul>
    </section>

    <section v-else-if="activeSection === 'events'" class="admin-section" aria-labelledby="events-heading">
      <div class="admin-section__heading">
        <h2 id="events-heading">Events</h2>
        <button type="button" class="primary-action" @click="startNew">Opret event</button>
      </div>
      <form class="admin-form" @submit.prevent="saveCurrent">
        <h3>{{ selectedId ? 'Redigér event' : 'Nyt event' }}</h3>
        <label>Titel<input v-model="eventDraft.title" required></label>
        <label>Beskrivelse<textarea v-model="eventDraft.description" rows="2"></textarea></label>
        <label>Dato og tid<input v-model="eventDraft.dateTime" type="datetime-local"></label>
        <label>Turnerings-id (valgfrit)<input v-model="eventDraft.tournamentId"></label>
        <div class="admin-form__actions">
          <button class="primary-action" type="submit" :disabled="isSaving">Gem event</button>
          <button v-if="selectedId" type="button" @click="startNew">Annuller</button>
        </div>
      </form>
      <ul class="admin-list">
        <li v-for="event in events" :key="event.id" class="admin-list__item">
          <div><strong>{{ event.title }}</strong><span>{{ event.date_time || 'Ingen dato' }}</span></div>
          <div class="admin-item-actions">
            <button type="button" @click="editEvent(event)">Redigér</button>
            <button type="button" @click="removeCurrent(event.id)">Slet</button>
          </div>
        </li>
      </ul>
    </section>

    <section v-else-if="activeSection === 'users'" class="admin-section" aria-labelledby="users-heading">
      <div class="admin-section__heading">
        <h2 id="users-heading">Brugere</h2>
        <button type="button" class="primary-action" @click="startNew">Opret bruger</button>
      </div>
      <p>Administratorers konti kan ikke slettes her. Adgangskoder kan ikke læses eller ændres fra adminvisningen.</p>
      <form class="admin-form" @submit.prevent="saveCurrent">
        <h3>{{ selectedId ? 'Redigér brugerprofil' : 'Opret bruger' }}</h3>
        <label v-if="!selectedId">Startadgangskode<input v-model="userDraft.password" type="password" minlength="8" required></label>
        <label>Brugernavn<input v-model="userDraft.username" maxlength="50" required></label>
        <label>Skole<input v-model="userDraft.school" maxlength="255" required></label>
        <div class="admin-form__actions">
          <button class="primary-action" type="submit" :disabled="isSaving">Gem bruger</button>
          <button v-if="selectedId" type="button" @click="startNew">Annuller</button>
        </div>
      </form>
      <ul class="admin-list">
        <li v-for="user in users" :key="user.id" class="admin-list__item">
          <div>
            <strong>{{ user.username }}{{ user.is_admin ? ' · Admin' : '' }}</strong>
            <span>{{ user.email }} · {{ user.school || 'Ingen skole' }}</span>
          </div>
          <div class="admin-item-actions">
            <button type="button" @click="editUser(user)">Redigér</button>
            <button type="button" :disabled="user.is_admin" @click="removeCurrent(user.id)">Slet</button>
          </div>
        </li>
      </ul>
    </section>

    <section v-else class="admin-section" aria-labelledby="requests-heading">
      <h2 id="requests-heading">Ventende adminanmodninger</h2>
      <p v-if="requests.length === 0 && !isLoading">Der er ingen ventende anmodninger.</p>
      <ul class="admin-list">
        <li v-for="request in requests" :key="request.user_id" class="admin-list__item">
          <div>
            <strong>{{ request.username }} · {{ request.email }}</strong>
            <span>{{ request.school || 'Ingen skole' }}</span>
          </div>
          <div class="admin-item-actions">
            <button type="button" @click="reviewRequest(request.user_id, 'approve')">Giv adminadgang</button>
            <button type="button" @click="reviewRequest(request.user_id, 'reject')">Afvis</button>
          </div>
        </li>
      </ul>
    </section>
  </section>
</template>

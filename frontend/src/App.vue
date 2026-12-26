<script lang="ts">
import { defineComponent } from 'vue'
import Header from './components/Header.vue'
import { authSession, refreshAuthSession } from './services/authService'

export default defineComponent({
  name: 'App',
  components: {
    Header
  },
  mounted() {
    if (authSession.value) {
      refreshAuthSession().catch((error: unknown) => {
        console.error('Could not refresh the signed-in user:', error)
      })
    }
  },
  data() {
   return {
     streak: {
       count: 0
     },
     museumTaskProgress: {
       completed: {} as Record<string, boolean>,
       rewarded: {} as Record<string, boolean>
     },
     streakQuotes: [
       'Hvert lille skridt bringer dig tættere på målet.',
       'Du bliver stærkere, hver gang du prøver.',
       'Giv ikke op – du er godt på vej!',
       'Din indsats i dag skaber dine muligheder i morgen.',
       'Øvelse gør dig bedre, lidt efter lidt.',
       'Du kan mere, end du tror.',
       'Fejl er en del af vejen til at lære.',
       'Bliv ved – dine fremskridt tæller.',
       'En ny opgave er en ny chance for at vokse.',
       'Du gør det fantastisk. Fortsæt sådan!'
     ],
     museumTasks: [
       'Find et maleri med en person, og beskriv personens humør.',
       'Find et kunstværk med en farve, du synes godt om.',
       'Vælg et værk, og find på en ny titel til det.',
       'Find et kunstværk, der viser naturen.',
       'Se efter penselstrøg eller andre spor af kunstnerens arbejde.',
       'Find et værk, hvor lys og skygge spiller en vigtig rolle.',
       'Vælg et kunstværk, og fortæl, hvad du tror sker i det.',
       'Find to kunstværker, der bruger farver på forskellige måder.',
       'Find et værk, der gør dig nysgerrig, og forklar hvorfor.',
       'Se efter former eller mønstre, der gentager sig i et kunstværk.',
       'Find et værk, du gerne ville have hængende derhjemme.',
       'Vælg et kunstværk, og forestil dig, hvilken lyd der passer til det.',
       'Find et værk med mange detaljer, og vælg din yndlingsdetalje.',
       'Find et værk, der ser ud til at fortælle en historie.',
       'Sammenlign et ældre og et nyere kunstværk. Hvad er forskelligt?',
       'Find et kunstværk, der bruger former på en overraskende måde.',
       'Vælg et værk, og beskriv det med tre ord.',
       'Find et værk, der får dig til at føle noget bestemt.',
       'Se efter, hvordan kunstneren har brugt pladsen i værket.',
       'Find et kunstværk, du ikke forstår endnu, og stil et spørgsmål til det.'
     ]
   }
  },
  methods: {
   completeTask() {
     this.streak.count += 1
   }
  },
  provide() {
   return {
     streak: this.streak,
     museumTaskProgress: this.museumTaskProgress,
     streakQuotes: this.streakQuotes,
     museumTasks: this.museumTasks,
     completeTask: () => this.completeTask()
   }
  }
})
</script>

<template>
  <div class="app-shell">
    <Header />
    <main class="page-content">
      <RouterView />
    </main>
  </div>
</template>

import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'
import AuthView from '../views/AuthView.vue'
import AchievementsView from '../views/AchievementsView.vue'
import ArtCardsView from '../views/ArtCardsView.vue'
import ArtworkChallengeView from '../views/ArtworkChallengeView.vue'
import CollectionView from '../views/CollectionView.vue'
import Friends from '../views/Friends.vue'
import HomeView from '../views/HomeView.vue'
import MyProfile from '../views/MyProfile.vue'
import ScoreBoard from '../views/ScoreBoard.vue'
import { authSession, clearAuthSession, refreshAuthSession } from '../services/authService'
import AdminView from '../views/AdminView.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: AuthView
  },
  {
    path: '/',
    name: 'home',
    component: HomeView
  },
  {
    path: '/art-cards',
    name: 'art-cards',
    component: ArtCardsView,
    meta: { requiresAuth: true }
  },
  {
    path: '/artwork/:id',
    name: 'artwork-challenge',
    component: ArtworkChallengeView,
    meta: { requiresAuth: true }
  },
  {
    path: '/collection',
    name: 'collection',
    component: CollectionView,
    meta: { requiresAuth: true }
  },
  {
    path: '/achievements',
    name: 'achievements',
    component: AchievementsView,
    meta: { requiresAuth: true }
  },
  {
    path: '/my-profile',
    name: 'my-profile',
    component: MyProfile,
    meta: { requiresAuth: true }
  },
  {
    path: '/scoreboard',
    name: 'scoreboard',
    component: ScoreBoard,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin',
    name: 'admin',
    component: AdminView,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/friend/:username',
    name: 'friend-profile',
    component: Friends,
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach(async (to) => {
  if (to.meta.requiresAuth && !authSession.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.meta.requiresAdmin && authSession.value) {
    try {
      await refreshAuthSession()
    } catch (error) {
      console.error('Could not verify admin access:', error)
      if (!authSession.value) {
        return { name: 'login', query: { redirect: to.fullPath } }
      }
      return { name: 'home' }
    }
    if (!authSession.value?.user.isAdmin) {
      return { name: 'home' }
    }
  }
  if (to.name === 'login' && authSession.value) {
    return { name: 'collection' }
  }
})

router.onError((error) => {
  if (/Invalid or expired token/.test(error.message)) {
    clearAuthSession()
  }
})

export default router

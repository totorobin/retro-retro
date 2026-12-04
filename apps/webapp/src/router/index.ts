import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const routes: RouteRecordRaw[] = [
  { path: '/login', name: 'login', component: () => import('../views/LoginView.vue') },
  { path: '/', name: 'home', component: () => import('../views/HomeRedirectView.vue'), meta: { requiresAuth: true } },
  {
    path: '/onboarding',
    name: 'onboarding',
    component: () => import('../views/OnboardingView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/squad/:squadId',
    name: 'squad',
    component: () => import('../views/SquadHomeView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/board/:boardId',
    name: 'board',
    component: () => import('../views/BoardView.vue'),
    meta: { requiresAuth: true },
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});

/** Garde globale : les routes protégées exigent une session valide (tâche 0002). */
router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) return true;
  const auth = useAuthStore();
  if (!auth.initialized) await auth.fetchCurrentUser();
  if (!auth.currentUser) {
    return { name: 'login', query: { ...to.query, redirect: to.fullPath } };
  }
  return true;
});

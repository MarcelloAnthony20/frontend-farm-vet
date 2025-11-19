/**
 * router/index.ts
 *
 * Automatic routes for `./src/pages/*.vue`
 */

// Composables
import { createRouter, createWebHistory } from 'vue-router/auto'
import { routes } from 'vue-router/auto-routes'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// Guard de autenticação
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()
  
  // Páginas que não precisam de autenticação
  const publicPages = ['/login']
  const isPublicPage = publicPages.includes(to.path)
  
  // Se está tentando acessar página pública e já está logado, redirecionar para dashboard
  if (isPublicPage && authStore.isAuthenticated) {
    next('/')
    return
  }
  
  // Se não está logado e tentando acessar página privada, redirecionar para login
  if (!isPublicPage && !authStore.isAuthenticated) {
    next('/login')
    return
  }
  
  // Caso contrário, continuar navegação
  next()
})

// Workaround for https://github.com/vitejs/vite/issues/11804
router.onError((err, to) => {
  if (err?.message?.includes?.('Failed to fetch dynamically imported module')) {
    if (!localStorage.getItem('vuetify:dynamic-reload')) {
      console.log('Reloading page to fix dynamic import error')
      localStorage.setItem('vuetify:dynamic-reload', 'true')
      location.assign(to.fullPath)
    } else {
      console.error('Dynamic import error, reloading page did not fix it', err)
    }
  } else {
    console.error(err)
  }
})

router.isReady().then(() => {
  localStorage.removeItem('vuetify:dynamic-reload')
})

export default router

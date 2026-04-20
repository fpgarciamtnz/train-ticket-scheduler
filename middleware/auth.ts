export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore()
  const isProtectedRoute = to.path.startsWith('/dashboard')
  const isGuestOnlyRoute = to.path === '/login' || to.path.startsWith('/sign-in') || to.path.startsWith('/sign-up')

  if (isProtectedRoute || isGuestOnlyRoute) {
    await authStore.fetchSession()
  }

  if (isProtectedRoute && !authStore.isAuthenticated) {
    authStore.clearSession()
    return navigateTo('/sign-in')
  }

  if (isGuestOnlyRoute && authStore.isAuthenticated) {
    return navigateTo('/dashboard')
  }
})

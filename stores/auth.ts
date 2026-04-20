interface AuthUser {
  id: number
  clerkUserId: string
  email: string
  name: string
  slug: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)
  const loading = ref(false)

  const isAuthenticated = computed(() => !!user.value)

  async function fetchSession() {
    loading.value = true
    try {
      const data = await $fetch<AuthUser | null>('/api/auth/session')
      user.value = data
      return data
    } catch {
      user.value = null
      return null
    } finally {
      loading.value = false
    }
  }

  function clearSession() {
    user.value = null
  }

  return { user, loading, isAuthenticated, fetchSession, clearSession }
})

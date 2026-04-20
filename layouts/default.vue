<script setup lang="ts">
const colorMode = useColorMode()
const auth = useAuthStore()
const { isLoaded, isSignedIn } = useAuth()

const navLinks = computed(() => {
  const links = [
    { label: 'Home', icon: 'i-heroicons-calendar-days', to: '/' },
  ]

  if (isLoaded.value && isSignedIn.value) {
    links.push(
      { label: 'Dashboard', icon: 'i-heroicons-squares-2x2', to: '/dashboard' },
    )

    if (auth.user) {
      links.push(
        { label: 'My Calendar', icon: 'i-heroicons-calendar-days', to: `/u/${auth.user.slug}` },
      )
    }
  } else {
    links.push(
      { label: 'Log in', icon: 'i-heroicons-shield-check', to: '/sign-in' },
      { label: 'Sign up', icon: 'i-heroicons-user-plus', to: '/sign-up' },
    )
  }
  return links
})

function toggleColorMode() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}

watch([isLoaded, isSignedIn], async ([loaded, signedIn]) => {
  if (!loaded) return

  if (!signedIn) {
    auth.clearSession()
    return
  }

  if (!auth.user) {
    await auth.fetchSession()
  }
}, { immediate: true })
</script>

<template>
  <div class="min-h-screen flex flex-col">
    <header class="border-b border-gray-200 dark:border-gray-800">
      <div class="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div class="flex items-center gap-4">
          <NuxtLink to="/" class="text-lg font-bold">Share My Skånetrafiken</NuxtLink>
          <nav class="flex gap-2">
            <UButton
              v-for="link in navLinks"
              :key="link.label"
              :to="link.to"
              :icon="link.icon"
              :label="link.label"
              variant="ghost"
              size="sm"
            />
          </nav>
        </div>
        <div class="flex items-center gap-2">
          <Show when="signed-in">
            <UserButton />
          </Show>
          <UButton
            :icon="colorMode.value === 'dark' ? 'i-heroicons-sun' : 'i-heroicons-moon'"
            variant="ghost"
            size="sm"
            @click="toggleColorMode"
          />
        </div>
      </div>
    </header>

    <main class="flex-1 max-w-5xl mx-auto px-4 py-6 w-full">
      <slot />
    </main>

    <footer class="border-t border-gray-200 dark:border-gray-800 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
      Share My Skånetrafiken
    </footer>
  </div>
</template>

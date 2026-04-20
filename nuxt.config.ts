// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  app: {
    head: {
      title: 'Share My Skånetrafiken',
    },
  },

  compatibilityDate: '2025-01-01',
  devtools: { enabled: true },

  modules: [
    '@clerk/nuxt',
    '@nuxt/ui',
    '@samk-dev/nuxt-vcalendar',
    '@pinia/nuxt',
    '@nuxt/icon',
    '@nuxthub/core',
    'nitro-cloudflare-dev',
  ],

  clerk: {
    signInUrl: '/sign-in',
    signUpUrl: '/sign-up',
  },

  hub: {
    db: 'sqlite',
  },

  nitro: {
    preset: 'cloudflare-pages',
  },

  typescript: {
    strict: true,
  },

  runtimeConfig: {
    plandayClientId: '',
    plandayRefreshToken: '',
    plandayEmployeeId: '',
    resendApiKey: '',
    resendFromEmail: '',
  },
})

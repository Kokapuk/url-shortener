// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/ui'],
  css: ['~/assets/base.css'],
  ssr: true,
  devServer: {
    port: 5173,
  },
  ui: {
    theme: {
      defaultVariants: {
        size: 'lg',
      },
    },
  },
  runtimeConfig: {
    public: {
      apiURL: process.env.NUXT_PUBLIC_API_URL,
      telegramBotUsername: process.env.NUXT_PUBLIC_TELEGRAM_BOT_USERNAME,
    },
  },
  app: {
    head: {
      title: 'URL Shortener',
      htmlAttrs: {
        lang: 'en',
      },
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
    },
  },
  routeRules: {
    '/': {
      redirect: '/links',
    },
  },
  components: {
    dirs: ['ui'],
  },
});

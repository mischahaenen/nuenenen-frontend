export default defineNuxtConfig({
  compatibilityDate: '2025-05-15',
  css: ['@/assets/css/main.scss'],
  modules: [
    '@pinia/nuxt',
    '@nuxtjs/color-mode',
    '@nuxt/image',
    '@nuxtjs/google-fonts',
  ],
  runtimeConfig: {
    strapiWebhookSecret: process.env.STRAPI_WEBHOOK_SECRET ?? '',
    vercelDeployHookUrl: process.env.VERCEL_DEPLOY_HOOK_URL ?? '',
    public: {
      strapiUrl: process.env.STRAPI_URL ?? 'http://localhost:1337/api',
      recaptchaSiteKey:
        process.env.RECAPTCHA_SITE_KEY ??
        '6Ld0QeYmAAAAAD1IoaQHoqvU7ucRUOwDEn_C0zaA',
    },
  },
  imports: {
    autoImport: true,
  },
  typescript: {
    strict: true,
    typeCheck: false,
  },
  build: {
    analyze: process.env.ANALYZE === 'true',
  },
  experimental: {
    payloadExtraction: false,
    treeshakeClientOnly: true,
  },
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/home'],
      failOnError: true,
    },
    compressPublicAssets: {
      gzip: true,
      brotli: true,
    },
    minify: true,
    routeRules: {
      '/**': {
        headers: {
          'X-Content-Type-Options': 'nosniff',
          'X-Frame-Options': 'DENY',
          'X-XSS-Protection': '1; mode=block',
          'Referrer-Policy': 'strict-origin-when-cross-origin',
          'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
          'Cache-Control': 'public, max-age=0, must-revalidate',
        },
      },
      '/api/**': {
        headers: { 'Cache-Control': 'no-store' },
      },
      '/static/**': {
        headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
      },
      '/assets/**': {
        headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
      },
      '/_nuxt/**': {
        headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
      },
    },
  },
  vite: {
    build: {
      chunkSizeWarningLimit: 500,
      cssCodeSplit: true,
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true,
        },
      },
      rollupOptions: {},
    },
    css: {
      preprocessorOptions: {
        scss: {
          api: 'modern-compiler',
          additionalData: '@use "@/assets/css/mixins.scss" as *;',
        },
      },
    },
    optimizeDeps: {
      include: ['vue', 'date-fns', '@vueuse/core'],
      exclude: ['vue-demi'],
    },
  },
  image: {
    domains: [
      'nuenenen-strapi-aws-s3-images-bucket.s3.eu-central-1.amazonaws.com',
    ],
    dir: 'assets/',
    formats: ['webp', 'png'],
    quality: 85,
    densities: [1, 2],
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536,
    },
    strapi: {
      baseURL:
        'https://nuenenen-strapi-aws-s3-images-bucket.s3.eu-central-1.amazonaws.com/',
    },
    presets: {
      avatar: {
        modifiers: {
          format: 'webp',
          width: 50,
          height: 50,
        },
      },
      banner: {
        modifiers: {
          format: 'webp',
          width: 1920,
          height: 600,
          quality: 90,
        },
      },
    },
  },
  devtools: {
    enabled: true,
    timeline: {
      enabled: true,
    },
  },
  googleFonts: {
    families: {
      Lato: [300, 400, 500, 700],
      Orbitron: [400, 500, 700],
    },
    display: 'swap',
    preconnect: true,
    prefetch: true,
    download: true,
    inject: true,
  },
  app: {
    head: {
      htmlAttrs: { lang: 'de' },
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        {
          rel: 'preconnect',
          href: 'https://fonts.gstatic.com',
          crossorigin: '',
        },
        {
          rel: 'dns-prefetch',
          href: '//nuenenen-strapi-aws-s3-images-bucket.s3.eu-central-1.amazonaws.com',
        },
      ],
    },
  },
})

import { createHash } from 'node:crypto'

const sha256 = (source: string) =>
  `'sha256-${createHash('sha256').update(source).digest('base64')}'`
const nuxtImageErrorHandler = "this.setAttribute('data-error', 1)"
const strapiUrl = process.env.STRAPI_URL ?? 'http://localhost:1337'
const imageHost =
  'nuenenen-strapi-aws-s3-images-bucket.s3.eu-central-1.amazonaws.com'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-25',
  css: ['@/assets/css/main.scss'],
  modules: [
    '@nuxt/eslint',
    '@pinia/nuxt',
    '@nuxtjs/color-mode',
    '@nuxt/image',
    '@nuxtjs/google-fonts',
    'nuxt-security',
    '@nuxtjs/sitemap',
  ],
  site: { url: 'https://www.pfadi-nuenenen.ch' },
  experimental: {
    defaults: {
      nuxtLink: { prefetchOn: { visibility: false, interaction: true } },
    },
  },
  runtimeConfig: {
    public: {
      strapiUrl,
      recaptchaSiteKey:
        process.env.RECAPTCHA_SITE_KEY ??
        '6Ld0QeYmAAAAAD1IoaQHoqvU7ucRUOwDEn_C0zaA',
    },
  },
  typescript: {
    nodeTsConfig: {
      include: ['../vitest.config.ts', '../playwright.config.ts'],
    },
    tsConfig: {
      include: ['../test/**/*'],
      compilerOptions: {
        noImplicitReturns: true,
        noFallthroughCasesInSwitch: true,
      },
    },
  },
  build: {
    analyze: process.env.ANALYZE === 'true',
    transpile: ['@vercel/speed-insights'],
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
      '/': { redirect: '/home' },
      '/**': {
        headers: {
          'Cache-Control': 'public, max-age=0, must-revalidate',
          'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
        },
      },
      '/_nuxt/**': {
        headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
      },
    },
  },
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: '@use "@/assets/css/mixins.scss" as *;',
        },
      },
    },
  },
  security: {
    corsHandler: false,
    removeLoggers: false,
    headers: {
      crossOriginEmbedderPolicy: false,
      strictTransportSecurity: false,
      xFrameOptions: 'DENY',
      referrerPolicy: 'strict-origin-when-cross-origin',
      permissionsPolicy: {
        camera: [],
        microphone: [],
        geolocation: [],
        'display-capture': false,
        fullscreen: false,
      },
      xDNSPrefetchControl: false,
      contentSecurityPolicy: {
        'default-src': ["'self'"],
        'script-src': [
          "'self'",
          'https://www.google.com/recaptcha/',
          'https://www.gstatic.com/recaptcha/',
        ],
        'script-src-attr': ["'unsafe-hashes'", sha256(nuxtImageErrorHandler)],
        'style-src': ["'self'", "'unsafe-inline'"],
        'img-src': ["'self'", 'data:', `https://${imageHost}`],
        'font-src': ["'self'"],
        'connect-src': [
          "'self'",
          new URL(strapiUrl).origin,
          'https://www.google.com/recaptcha/',
        ],
        'frame-src': [
          'https://pfadiheime.ch',
          'https://www.google.com/recaptcha/',
          'https://recaptcha.google.com/recaptcha/',
        ],
        'frame-ancestors': ["'none'"],
        'form-action': ["'self'"],
        'base-uri': ["'none'"],
        'object-src': ["'none'"],
        'upgrade-insecure-requests': true,
      },
    },
  },
  $development: {
    security: { headers: { contentSecurityPolicy: false } },
  },
  image: {
    domains: [imageHost, new URL(strapiUrl).host],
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
    vercel: { minimumCacheTTL: 31 * 24 * 60 * 60 },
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
  colorMode: {
    classSuffix: '-mode',
  },
  devtools: {
    enabled: true,
  },
  googleFonts: {
    families: {
      Lato: [300, 400, 500, 700],
      Orbitron: [400, 500, 700],
    },
    display: 'swap',
    preconnect: false,
    prefetch: true,
    download: true,
    inject: true,
  },
  app: {
    head: {
      htmlAttrs: { lang: 'de' },
      titleTemplate: 'Pfadi Nünenen - %s',
    },
  },
})

import { resolve } from 'path'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'happy-dom',
    globals: true,
    setupFiles: ['./test/setup.ts'],
    exclude: ['node_modules', 'test/e2e/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'lcov'],
      include: [
        'app/components/**/*.vue',
        'app/composables/**/*.{js,ts}',
        'app/pages/**/*.vue',
      ],
      exclude: [
        'node_modules/**',
        'test/**',
        '**/*.test.{js,ts}',
        '**/*.spec.{js,ts}',
      ],
    },
  },
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'app'),
      '~': resolve(import.meta.dirname, 'app'),
      '#': resolve(import.meta.dirname, '.nuxt'),
    },
  },
})

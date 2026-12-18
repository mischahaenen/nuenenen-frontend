import { config } from '@vue/test-utils'
import { vi } from 'vitest'
import '@testing-library/jest-dom'
import * as Vue from 'vue'

Object.assign(global, Vue)

const mockNuxtComposables = {
  useAsyncData: vi.fn((_key, _fn, opts) => {
    const mockData = null
    const result = {
      data: { value: opts?.transform ? opts.transform(null) : mockData },
      error: { value: null },
      pending: { value: false },
      refresh: vi.fn(),
    }
    return Promise.resolve(result)
  }),
  useRuntimeConfig: vi.fn(() => ({
    public: {
      strapi: {
        url: 'http://localhost:1337',
      },
    },
  })),
  useHead: vi.fn(),
  useSeoMeta: vi.fn(),
  useRoute: vi.fn(() => ({
    params: {},
    query: {},
    path: '/',
    fullPath: '/',
    meta: {},
  })),
  navigateTo: vi.fn(),
  useState: vi.fn(),
  createError: vi.fn(),
  resolveComponent: vi.fn((name) => ({
    name,
    template: `<div class="${name.toLowerCase()}"></div>`,
  })),
  useReadingTime: vi.fn(() => ({
    calculateBlocksReadingTime: vi.fn(() => 5),
  })),
  useColorMode: vi.fn(() => ({ value: 'light' })),
  useScrollY: vi.fn(() => ({ value: 0 })),
}

const NuxtImg = {
  template: '<img :src="src" :alt="alt" />',
  props: ['src', 'alt', 'format', 'provider', 'sizes', 'modifiers'],
}

const NuxtLink = {
  template: '<a :href="to"><slot /></a>',
  props: ['to'],
}

Object.assign(global, mockNuxtComposables)

config.global.mocks = {
  ...mockNuxtComposables,
}

config.global.stubs = {
  NuxtImg,
  NuxtLink,
  'nuxt-img': NuxtImg,
  'nuxt-link': NuxtLink,
  ReadingTime: true,
  RichTextComponent: true,
  TitleComponent: true,
  SliderComponent: true,
  ClientOnly: {
    template: '<div class="client-only"><slot /></div>',
  },
}

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

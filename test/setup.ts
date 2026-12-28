import { config } from '@vue/test-utils'
import { vi } from 'vitest'
import '@testing-library/jest-dom'
import * as Vue from 'vue'
import StrapiImage from '~/components/StrapiImage.vue'

const vueApisWithoutDomNames = Object.entries(Vue).filter(
  ([name]) => !(name in globalThis),
)

Object.assign(globalThis, Object.fromEntries(vueApisWithoutDomNames))

const mockNuxtComposables = {
  useStrapi: vi.fn(async () => Vue.ref()),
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
  props: ['src', 'alt', 'format', 'sizes'],
}

const NuxtLink = {
  template: '<a :href="to"><slot /></a>',
  props: ['to'],
}

Object.assign(globalThis, mockNuxtComposables)

config.global.mocks = {
  ...mockNuxtComposables,
}

config.global.components = { StrapiImage }

config.global.stubs = {
  NuxtImg,
  NuxtLink,
  ReadingTime: true,
  RichTextComponent: true,
  TitleComponent: true,
  SliderComponent: true,
  ClientOnly: {
    template: '<div class="client-only"><slot /></div>',
  },
}

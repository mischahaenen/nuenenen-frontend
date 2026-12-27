import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent, ref } from 'vue'
import { vi } from 'vitest'
import type { Component } from 'vue'
import type { MountingOptions } from '@vue/test-utils'

type AsyncWrapperOptions = {
  asyncData?: { data?: unknown; error?: unknown }
  route?: unknown
  props?: Record<string, unknown>
  global?: MountingOptions<unknown>['global']
}

type AsyncDataOptions = { transform?: (input: { data: unknown }) => unknown }

export async function createAsyncWrapper(
  component: Component,
  options: AsyncWrapperOptions = {},
) {
  vi.stubGlobal(
    'useAsyncData',
    vi.fn((_key: string, _fn: unknown, opts?: AsyncDataOptions) => {
      const rawData = options.asyncData?.data ?? null
      let data: unknown = rawData
      if (opts?.transform && rawData !== null) {
        data = opts.transform({ data: rawData })
      }
      return Promise.resolve({
        data: ref(data),
        error: ref(options.asyncData?.error ?? null),
        pending: ref(false),
        refresh: vi.fn(),
      })
    }),
  )

  if (options.route) {
    vi.stubGlobal(
      'useRoute',
      vi.fn(() => options.route),
    )
  }

  const Wrapper = defineComponent({
    components: { AsyncComponent: component },
    setup() {
      return { componentProps: options.props || {} }
    },
    template: '<Suspense><AsyncComponent v-bind="componentProps" /></Suspense>',
  })

  const wrapper = mount(Wrapper, {
    global: {
      stubs: {
        SliderComponent: {
          name: 'SliderComponent',
          template: '<div class="slider-component"></div>',
          props: ['images'],
        },
        RichTextComponent: {
          name: 'RichTextComponent',
          template: '<div class="rich-text-component"></div>',
          props: ['content'],
        },
        TitleComponent: {
          name: 'TitleComponent',
          template: '<div class="title-component"></div>',
          props: ['title', 'index'],
        },
        NuxtLink: {
          name: 'NuxtLink',
          template: '<a :href="to" class="nuxt-link"><slot /></a>',
          props: ['to'],
        },
        NuxtImg: {
          name: 'NuxtImg',
          template: '<img :src="src" :alt="alt" class="nuxt-img" />',
          props: [
            'src',
            'alt',
            'format',
            'provider',
            'sizes',
            'loading',
            'fetchpriority',
            'quality',
            'width',
            'height',
            'modifiers',
          ],
        },
        ReadingTime: {
          name: 'ReadingTime',
          template: '<span class="reading-time"></span>',
          props: ['time', 'unit'],
        },
        ClientOnly: {
          template: '<div class="client-only"><slot /></div>',
        },
        ...options.global?.stubs,
      },
      ...options.global,
    },
  })

  await flushPromises()
  return wrapper
}

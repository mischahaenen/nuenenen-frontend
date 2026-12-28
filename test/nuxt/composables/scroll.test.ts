import { expect, test } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { useScrollY } from '~/composables/scroll'

const scrollTo = (y: number) => {
  window.scrollTo(0, y)
  window.dispatchEvent(new Event('scroll'))
}

test('follows the scroll position only while mounted', async () => {
  const wrapper = await mountSuspended({
    setup: () => {
      const scrollY = useScrollY()
      return () => h('p', scrollY.value)
    },
  })

  scrollTo(120)
  await nextTick()
  expect(wrapper.text()).toBe('120')

  wrapper.unmount()
  scrollTo(300)
  expect(useState('scroll-y').value).toBe(120)
})

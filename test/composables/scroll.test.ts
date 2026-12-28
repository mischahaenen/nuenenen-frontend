import { expect, test, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { useScrollY } from '~/composables/scroll'

const scrollTo = (y: number) => {
  window.scrollTo(0, y)
  window.dispatchEvent(new Event('scroll'))
}

test('follows the scroll position only while mounted', () => {
  const position = ref(0)
  vi.mocked(useState).mockReturnValue(position)
  const wrapper = mount({
    setup: () => {
      useScrollY()
      return () => h('div')
    },
  })

  scrollTo(120)
  expect(position.value).toBe(120)

  wrapper.unmount()
  scrollTo(300)
  expect(position.value).toBe(120)
})

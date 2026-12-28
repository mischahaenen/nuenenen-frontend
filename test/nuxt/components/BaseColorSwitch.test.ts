import { afterEach, expect, test } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import BaseColorSwitch from '~/components/BaseColorSwitch.vue'

const mountSwitch = async () => {
  const colorSwitch = await mountSuspended(BaseColorSwitch)
  const state = () =>
    colorSwitch.findAll('li').map((item) => item.classes().join(' '))
  return { colorSwitch, state }
}

afterEach(() => {
  useColorMode().preference = 'system'
  useColorMode().unknown = false
})

test('offers system, light and dark, with system preferred', async () => {
  const { colorSwitch, state } = await mountSwitch()
  const icons = colorSwitch.findAll('svg').map((svg) => svg.classes()[1])
  expect(icons).toEqual(['feather-monitor', 'feather-sun', 'feather-moon'])
  expect(state()).toEqual(['preferred', 'selected', ''])
})

test('marks no mode while the colour mode is unknown', async () => {
  useColorMode().unknown = true
  const { state } = await mountSwitch()
  expect(state()).toEqual(['', '', ''])
})

test('switches to dark mode', async () => {
  const { colorSwitch, state } = await mountSwitch()
  await colorSwitch.get('.feather-moon').trigger('click')
  expect(useColorMode().value).toBe('dark')
  expect(state()).toEqual(['', '', 'preferred selected'])
})

test('switches from dark back to light mode', async () => {
  useColorMode().preference = 'dark'
  const { colorSwitch, state } = await mountSwitch()
  await colorSwitch.get('.feather-sun').trigger('click')
  expect(useColorMode().value).toBe('light')
  expect(state()).toEqual(['', 'preferred selected', ''])
})

test.fails('PR 20: offers each colour mode as a labelled button', async () => {
  const { colorSwitch } = await mountSwitch()
  const labels = colorSwitch
    .findAll('button')
    .map((button) => button.attributes('aria-label'))
  expect(labels.filter(Boolean)).toHaveLength(3)
})

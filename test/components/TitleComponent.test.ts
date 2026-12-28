import { expect, test } from 'vitest'
import { mount } from '@vue/test-utils'
import TitleComponent from '~/components/TitleComponent.vue'

const createWrapper = (props = {}) => {
  const defaultProps = {
    title: 'Test Title',
    index: 0,
  }

  return mount(TitleComponent, {
    props: { ...defaultProps, ...props },
  })
}

test('renders the component with title', () => {
  const wrapper = createWrapper()
  expect(wrapper.exists()).toBe(true)
  expect(wrapper.find('h2').exists()).toBe(true)
})

test('renders simple title for odd index', () => {
  const wrapper = createWrapper({ title: 'Simple Title', index: 1 })
  const h2 = wrapper.find('h2')
  expect(h2.text()).toBe('Simple Title')
  expect(h2.classes()).toContain('title')
})

test('shows the title as text with the last word highlighted for even index', () => {
  const wrapper = createWrapper({ title: 'Hello World Test', index: 0 })
  const h2 = wrapper.find('h2')
  expect(h2.classes()).toContain('title')
  expect(h2.text()).toBe('Hello World Test')
  expect(h2.find('.highlight').text()).toBe('Test')
})

test('wraps only the last word, not single letters', () => {
  const wrapper = createWrapper({ title: 'First Last', index: 2 })
  expect(wrapper.findAll('h2 span')).toHaveLength(1)
  expect(wrapper.find('h2').element.firstChild?.textContent).toBe('First ')
})

test('handles missing title gracefully', () => {
  const wrapper = createWrapper({ title: null, index: 0 })
  expect(wrapper.exists()).toBe(true)

  const h2 = wrapper.find('h2')
  expect(h2.exists()).toBe(true)
})

test('handles empty title', () => {
  const wrapper = createWrapper({ title: '', index: 0 })
  expect(wrapper.find('h2').text()).toBe('')
})

test('highlights a single word title completely', () => {
  const wrapper = createWrapper({ title: 'Single', index: 0 })
  expect(wrapper.find('h2').text()).toBe('Single')
  expect(wrapper.find('.highlight').text()).toBe('Single')
})

test('highlights only for even index', () => {
  for (const index of [0, 2]) {
    const wrapper = createWrapper({ title: 'Test', index })
    expect(wrapper.find('.highlight').text()).toBe('Test')
  }
  for (const index of [1, 3]) {
    const wrapper = createWrapper({ title: 'Test', index })
    expect(wrapper.find('h2').text()).toBe('Test')
    expect(wrapper.find('.highlight').exists()).toBe(false)
  }
})

test('keeps the spacing of a title with multiple spaces', () => {
  const wrapper = createWrapper({ title: 'Word  With   Spaces', index: 0 })
  expect(wrapper.find('h2').element.textContent?.trim()).toBe(
    'Word  With   Spaces',
  )
  expect(wrapper.find('.highlight').text()).toBe('Spaces')
})

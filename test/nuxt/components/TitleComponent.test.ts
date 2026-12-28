import { expect, test } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import TitleComponent from '~/components/TitleComponent.vue'

const mountTitle = (title: string | null, index: number) =>
  mountSuspended(TitleComponent, { props: { title, index } })

test('shows the title as plain text for odd index', async () => {
  const title = await mountTitle('Simple Title', 1)
  expect(title.get('h2').text()).toBe('Simple Title')
  expect(title.find('.highlight').exists()).toBe(false)
})

test('shows the title as text with the last word highlighted for even index', async () => {
  const title = await mountTitle('Hello World Test', 0)
  expect(title.get('h2').text()).toBe('Hello World Test')
  expect(title.get('.highlight').text()).toBe('Test')
})

test('wraps only the last word, not single letters', async () => {
  const title = await mountTitle('First Last', 2)
  expect(title.findAll('h2 span')).toHaveLength(1)
  expect(title.get('h2').element.firstChild?.textContent).toBe('First ')
})

test('shows an empty heading for a missing or empty title', async () => {
  expect((await mountTitle(null, 0)).get('h2').text()).toBe('')
  expect((await mountTitle('', 0)).get('h2').text()).toBe('')
})

test('highlights a single word title completely', async () => {
  const title = await mountTitle('Single', 0)
  expect(title.get('h2').text()).toBe('Single')
  expect(title.get('.highlight').text()).toBe('Single')
})

test('highlights only for even index', async () => {
  for (const index of [0, 2]) {
    expect((await mountTitle('Test', index)).get('.highlight').text()).toBe(
      'Test',
    )
  }
  for (const index of [1, 3]) {
    expect((await mountTitle('Test', index)).find('.highlight').exists()).toBe(
      false,
    )
  }
})

test('keeps the spacing of a title with multiple spaces', async () => {
  const title = await mountTitle('Word  With   Spaces', 0)
  expect(title.get('h2').element.textContent?.trim()).toBe(
    'Word  With   Spaces',
  )
  expect(title.get('.highlight').text()).toBe('Spaces')
})

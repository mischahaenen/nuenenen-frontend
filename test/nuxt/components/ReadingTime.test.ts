import { expect, test } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ReadingTime from '~/components/ReadingTime.vue'

const shownText = async (time: number | string, unit: string) =>
  (await mountSuspended(ReadingTime, { props: { time, unit } })).text()

test('shows the reading time in German', async () => {
  expect(await shownText(3, 'Minuten')).toBe('3 Minuten zum Lesen')
  expect(await shownText(1, 'Minute')).toBe('1 Minute zum Lesen')
})

test('shows a time given as text', async () => {
  expect(await shownText('7', 'Minuten')).toBe('7 Minuten zum Lesen')
})

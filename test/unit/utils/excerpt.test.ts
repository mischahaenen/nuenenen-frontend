import { expect, test } from 'vitest'
import type { BlocksContent } from 'vue-strapi-blocks-renderer'
import { getExcerpt } from '../../../app/utils/excerpt'

const paragraph = (...texts: string[]): BlocksContent[number] => ({
  type: 'paragraph',
  children: texts.map((text) => ({ type: 'text', text })),
})

test('returns the text of the first paragraph', () => {
  expect(
    getExcerpt([
      {
        type: 'heading',
        level: 2,
        children: [{ type: 'text', text: 'Titel' }],
      },
      paragraph('Zwei Wochen ', 'im Zelt.'),
      paragraph('Zweiter Absatz'),
    ]),
  ).toBe('Zwei Wochen im Zelt.')
})

test('includes link text and collapses line breaks', () => {
  expect(
    getExcerpt([
      {
        type: 'paragraph',
        children: [
          { type: 'text', text: 'Mehr dazu\nim ' },
          {
            type: 'link',
            url: 'https://example.org',
            children: [{ type: 'text', text: 'Programm' }],
          },
        ],
      },
    ]),
  ).toBe('Mehr dazu im Programm')
})

test('skips empty paragraphs', () => {
  expect(getExcerpt([paragraph(''), paragraph('Spuren im Schnee')])).toBe(
    'Spuren im Schnee',
  )
})

test('cuts long text at a word boundary', () => {
  const words = Array.from({ length: 40 }, (_, index) => `Wort${index}`)
  const excerpt = getExcerpt([paragraph(words.join(' '))])
  expect(excerpt).toMatch(/^Wort0 Wort1 .* Wort\d+…$/)
  expect(excerpt!.length).toBeLessThanOrEqual(161)
  expect(words.join(' ')).toContain(excerpt!.slice(0, -1) + ' ')
})

test('returns nothing without text', () => {
  expect(getExcerpt(null)).toBeUndefined()
  expect(getExcerpt([])).toBeUndefined()
  expect(getExcerpt([paragraph(' ')])).toBeUndefined()
})

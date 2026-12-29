import { expect, test } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import ImageGallery from '~/components/ImageGallery.vue'

const image = (id: number, alternativeText: string | null): Image => ({
  id,
  name: `bild-${id}.webp`,
  alternativeText,
  width: 800,
  height: 600,
  hash: `bild-${id}`,
  ext: '.webp',
  url: `https://files.example.org/bild-${id}.webp`,
})

const mountGallery = (images: Image[] | null) =>
  mountSuspended(ImageGallery, { props: { images } })

const slideLabels = async (images: Image[]) =>
  (await mountGallery(images))
    .findAll('li button img')
    .map((slide) => slide.attributes('alt'))

test('shows nothing without images', async () => {
  for (const images of [null, []]) {
    const gallery = await mountGallery(images)
    expect(gallery.findAll('img, button')).toHaveLength(0)
  }
})

test('shows a single image as one button without navigation', async () => {
  const gallery = await mountGallery([image(1, 'Lagerfeuer')])
  expect(gallery.findAll('button')).toHaveLength(1)
  expect(gallery.get('button img').attributes('alt')).toBe('Lagerfeuer')
  expect(gallery.text()).not.toContain('Bild 1 von 1')
})

test('shows one button per image, named by its alt text', async () => {
  expect(
    await slideLabels([
      image(1, 'Lagerfeuer'),
      image(2, null),
      image(3, 'See'),
    ]),
  ).toEqual(['Lagerfeuer', 'bild-2.webp', 'See'])
})

test('tells screen readers which image is shown', async () => {
  const gallery = await mountGallery([
    image(1, 'Lagerfeuer'),
    image(2, 'Zelt'),
    image(3, 'See'),
  ])
  expect(gallery.get('[aria-live="polite"]').text()).toBe('Bild 1 von 3')
})

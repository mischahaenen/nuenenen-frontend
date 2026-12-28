import { expect, test, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import BlogPost from '~/pages/blog/[slug].vue'

const { cms } = vi.hoisted(() => ({ cms: { posts: [] as Post[] } }))
mockNuxtImport(
  'useStrapi',
  () => async (_path: string, query: Record<string, string>) =>
    ref(cms.posts.filter((post) => post.slug === query['filters[slug][$eq]'])),
)

const photoUrl = (name: string) =>
  `https://nuenenen-strapi-aws-s3-images-bucket.s3.eu-central-1.amazonaws.com/${name}.webp`

const format = (name: string) => ({
  url: photoUrl(name),
  width: 800,
  height: 600,
})

const post = (slug: string, formats: Image['formats']): Post => ({
  id: 1,
  title: 'Sommerlager',
  slug,
  createdAt: '2030-07-20T10:00:00.000Z',
  step: null,
  description: [
    {
      type: 'paragraph',
      children: [{ type: 'text', text: 'Zwei Wochen im Zelt.' }],
    },
  ],
  images: [
    {
      id: 1,
      name: 'zelt',
      hash: 'zelt',
      ext: '.webp',
      alternativeText: 'Zelt am See',
      formats,
      ...format('zelt'),
    },
  ],
})

cms.posts = [
  post('sommerlager', { large: format('large'), medium: format('medium') }),
  post('waldtag', { medium: format('medium') }),
  post('pfingstlager', null),
]

const metaContent = (property: string) =>
  document.head
    .querySelector(`meta[property="${property}"]`)
    ?.getAttribute('content')

test('shows the post of the slug in the address', async () => {
  const page = await mountSuspended(BlogPost, { route: '/blog/sommerlager' })
  expect(page.get('h1').text()).toBe('Sommerlager')
  expect(page.get('article').text()).toContain('Zwei Wochen im Zelt.')
  expect(page.find('img[alt="Zelt am See"]').exists()).toBe(true)
})

test('links back to the home page', async () => {
  const page = await mountSuspended(BlogPost, { route: '/blog/sommerlager' })
  const back = page.findAll('a').find((link) => link.text() === 'Zurück')
  expect(back?.attributes('href')).toBe('/')
})

test.each([
  ['sommerlager', 'large'],
  ['waldtag', 'medium'],
  ['pfingstlager', 'zelt'],
])('describes %s for link previews with the %s image', async (slug, image) => {
  await mountSuspended(BlogPost, { route: `/blog/${slug}` })
  await vi.waitFor(() => expect(metaContent('og:image')).toBe(photoUrl(image)))
  expect(document.title).toBe('Pfadi Nünenen - Sommerlager')
  expect(metaContent('og:description')).toBe('Zwei Wochen im Zelt.')
})

test('answers an unknown slug with a 404', async () => {
  const page = await mountSuspended(BlogPost, { route: '/blog/gibt-es-nicht' })
  expect(page.find('h1').exists()).toBe(false)
  expect(useError().value).toMatchObject({ statusCode: 404 })
  await clearError()
})

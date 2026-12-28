import { expect, test, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import StepsComponent from '~/components/pageZone/StepsComponent.vue'

const { cms } = vi.hoisted(() => ({
  cms: { steps: null as (Step & { logo: Image })[] | null },
}))
mockNuxtImport('useStrapi', () => async () => ref(cms.steps))

const host =
  'https://nuenenen-strapi-aws-s3-images-bucket.s3.eu-central-1.amazonaws.com'

const step = (id: number, Name: string) => {
  const name = Name.toLowerCase()
  const url = `${host}/${name}.webp`
  const logo = {
    id,
    name,
    hash: name,
    ext: '.webp',
    url,
    width: 400,
    height: 400,
    alternativeText: null,
  }
  return { id, Name, Slug: name, Description: `Alles zur ${Name}`, logo }
}

const mountSteps = (steps: Step[], route = '/abteilung') =>
  mountSuspended(StepsComponent, {
    route,
    props: {
      index: 0,
      zone: {
        id: 1,
        __component: 'pages.steps',
        Title: 'Unsere Stufen',
        Description: [
          { type: 'paragraph', children: [{ type: 'text', text: 'Für alle' }] },
        ],
        steps,
      },
    },
  })

test('shows the title and description', async () => {
  cms.steps = []
  const zone = await mountSteps([])
  expect(zone.get('h2').text()).toBe('Unsere Stufen')
  expect(zone.get('p').text()).toBe('Für alle')
  expect(zone.findAll('article')).toHaveLength(0)
})

test('links the zone steps in the step order, with their logo', async () => {
  const steps = [
    step(1, 'Pfadistufe'),
    step(2, 'Biberstufe'),
    step(3, 'Archiv'),
    step(4, 'Wolfsstufe'),
  ]
  cms.steps = steps
  const zone = await mountSteps(steps.slice(0, 3))
  const links = zone.findAll('article a')
  expect(links.map((link) => link.attributes('href'))).toEqual([
    '/abteilung/biberstufe',
    '/abteilung/pfadistufe',
  ])
  expect(links.map((link) => link.text())).toEqual([
    'BiberstufeAlles zur Biberstufe',
    'PfadistufeAlles zur Pfadistufe',
  ])
  expect(zone.get('img').attributes('alt')).toBe('biberstufe')
  expect(zone.get('img').attributes('src')).toMatch(
    /^\/_ipx\/.*\/biberstufe\.webp$/,
  )
})

test('shows no steps when the CMS sends none', async () => {
  cms.steps = null
  const zone = await mountSteps([step(1, 'Pfadistufe')])
  expect(zone.findAll('article')).toHaveLength(0)
})

test.fails('PR 16e: links the steps from a Stufe page', async () => {
  cms.steps = [step(1, 'Pfadistufe')]
  const zone = await mountSteps(cms.steps, '/abteilung/biberstufe')
  expect(zone.get('article a').attributes('href')).toBe('/abteilung/pfadistufe')
})

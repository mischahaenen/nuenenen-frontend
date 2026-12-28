import { expect, test } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import StepsComponent from '~/components/pageZone/StepsComponent.vue'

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

const mountSteps = (steps: StepZone['steps'], route = '/abteilung') =>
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
  const zone = await mountSteps([])
  expect(zone.get('h2').text()).toBe('Unsere Stufen')
  expect(zone.get('p').text()).toBe('Für alle')
  expect(zone.findAll('article')).toHaveLength(0)
})

test('links the zone steps in the step order, with their logo', async () => {
  const zone = await mountSteps([
    step(1, 'Pfadistufe'),
    step(2, 'Biberstufe'),
    step(3, 'Archiv'),
  ])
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

test.fails('PR 16e: links the steps from a Stufe page', async () => {
  const zone = await mountSteps(
    [step(1, 'Pfadistufe')],
    '/abteilung/biberstufe',
  )
  expect(zone.get('article a').attributes('href')).toBe('/abteilung/pfadistufe')
})

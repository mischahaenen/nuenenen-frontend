import { expect, test } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import TeamComponent from '~/components/pageZone/TeamComponent.vue'

const host =
  'https://nuenenen-strapi-aws-s3-images-bucket.s3.eu-central-1.amazonaws.com'

const portrait = {
  id: 10,
  name: 'robin.webp',
  hash: 'robin',
  ext: '.webp',
  url: `${host}/robin.webp`,
  width: 400,
  height: 400,
  alternativeText: 'Robin am Lagerfeuer',
}

const leader = (id: number, Name: string, Image: Leader['Image']) => ({
  id,
  Name,
  Position: 'Stufenleitung',
  Email: `${Name.toLowerCase()}@example.org`,
  Image,
})

const mountTeam = (leaders: Leader[]) =>
  mountSuspended(TeamComponent, {
    props: {
      index: 1,
      zone: {
        id: 1,
        __component: 'pages.group',
        Title: 'Leitung',
        leaders,
      },
    },
  })

test('shows the leaders in zone order, with a portrait when there is one', async () => {
  const team = await mountTeam([
    leader(3, 'Kim', null),
    leader(1, 'Robin', portrait),
  ])
  expect(team.findAll('h3').map((name) => name.text())).toEqual([
    'Kim',
    'Robin',
  ])
  const [kim, robin] = team.findAll('button')
  expect(kim?.find('img').exists()).toBe(false)
  expect(robin?.get('img').attributes('alt')).toBe('Robin am Lagerfeuer')
  expect(robin?.get('img').attributes('src')).toMatch(
    /^\/_ipx\/.*\/robin\.webp$/,
  )
})

test('links the email address of a leader', async () => {
  const team = await mountTeam([leader(1, 'Robin', null)])
  expect(team.get('a').attributes('href')).toBe('mailto:robin@example.org')
  expect(team.get('a').text()).toBe('robin@example.org')
})

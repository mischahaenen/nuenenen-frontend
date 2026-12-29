import { expect, test } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import KastenzettelComponent from '~/components/pageZone/KastenzettelComponent.vue'

const mountActivity = (
  StartDate: string,
  EndDate: string,
  route = '/abteilung/pfadistufe',
) =>
  mountSuspended(KastenzettelComponent, {
    route,
    props: {
      index: 1,
      zone: {
        id: 1,
        __component: 'pages.kastenzeddel',
        Title: 'Schnitzeljagd',
        Description: null,
        StartDate,
        EndDate,
        StartTime: '14:00:00',
        EndTime: '17:30:00',
        Location: 'Waldhütte',
      },
    },
  })

const shownText = async (StartDate: string, EndDate: string) =>
  (await mountActivity(StartDate, EndDate))
    .findAll('p, span')
    .map((element) => element.text().replace(/\s+/g, ' '))
    .join(' | ')

test('a one-day activity shows day, month and times', async () => {
  const text = await shownText('2030-06-08', '2030-06-08')
  expect(text).toContain('08 | Juni')
  expect(text).toContain('14:00 bis 17:30 Uhr')
})

test('a longer activity shows both dates with times', async () => {
  const text = await shownText('2030-05-04', '2030-05-05')
  expect(text).toContain('04.05 | bis 05.05')
  expect(text).toContain(
    '04. Mai 2030 um 14:00 Uhr bis 05. Mai 2030 um 17:30 Uhr',
  )
})

test('abbreviated months end in a single dot', async () => {
  const text = await shownText('2031-01-30', '2031-02-01')
  expect(text).toContain('30.01 | bis 01.02')
  expect(text).toContain(
    '30. Jan. 2031 um 14:00 Uhr bis 01. Feb. 2031 um 17:30 Uhr',
  )
})

test('shows the title and place of the activity', async () => {
  const activity = await mountActivity('2030-06-08', '2030-06-08')
  expect(activity.get('h2').text()).toBe('Nächste Aktivität')
  expect(activity.get('h3').text()).toBe('Schnitzeljagd')
  expect(activity.get('ul').text()).toContain('Waldhütte')
})

for (const [route, href] of [
  ['/abteilung/pfadistufe', '/kontakt?stufe=pfadistufe'],
  ['/abteilung/pfadistufeinfos', '/kontakt?stufe=pfadistufe'],
  ['/home', '/kontakt'],
]) {
  test(`Abmelden on ${route} links to ${href}`, async () => {
    const activity = await mountActivity('2030-06-08', '2030-06-08', route)
    const abmelden = activity.get('a')
    expect(abmelden.text()).toBe('Abmelden')
    expect(abmelden.attributes('href')).toBe(href)
  })
}

import type { Locator } from '@playwright/test'
import { expect, ignoringSpaces, isShown, test } from './fixtures'

const pages: Record<string, [string, ...string[]]> = {
  '/home': ['Willkommen bei Home', 'Neuigkeiten', 'Aus den Stufen', 'sarasani'],
  '/abteilung': [
    'Willkommen bei Abteilung',
    'Unsere Stufen',
    'Alles zur Biberstufe',
    'Das sind wir',
    'Seit vielen Jahren draussen',
    'Abteilungsleitung',
  ],
  '/infos': ['Willkommen bei Aktivitäten', 'Infos der Stufen', 'Unterlagen'],
  '/pfadiheim': ['Willkommen bei Pfadiheim', 'Unser Heim'],
  '/mitmachen': ['Willkommen bei Mitmachen', 'Schnuppern', 'schnuppertag'],
  '/kontakt': ['Willkommen bei Kontakt', 'Nachricht schreiben', 'Absenden'],
  '/datenschutz': ['Willkommen bei Datenschutz', 'Deine Daten'],
  '/haddock': ['Willkommen bei Haddock', 'Beschreibung von Haddock'],
  '/abteilung/biberstufe': ['Biberstufe', 'Alles zur Biberstufe'],
  '/abteilung/wolfsstufe': [
    'Wolfsstufe',
    'Programm Wolfsstufe',
    'programm-bild',
  ],
  '/abteilung/pfadistufe': [
    'Pfadistufe',
    'Was wir machen',
    'Nächste Aktivität',
    '04. Mai 2030 um 14:00 Uhr bis 05. Mai 2030 um 17:00 Uhr',
    'Leitung Pfadistufe',
    'robin.webp',
  ],
  '/abteilung/pfadistufeinfos': [
    'Pfadistufe Infos',
    'Schnitzeljagd',
    'Wir suchen den Schatz',
    'Waldhütte',
    '08 Juni',
    '14:00 bis 17:00 Uhr',
    'Programm Pfadistufe',
    'programm-vorschau',
  ],
  '/blog/sommerlager': [
    'Sommerlager im Testwald',
    'Zwei Wochen im Zelt',
    'sarasani',
  ],
  '/blog/papiersammlung': ['Papiersammlung'],
}

for (const [path, [title, ...content]] of Object.entries(pages)) {
  test(`${path} shows its content`, async ({ page }) => {
    await page.goto(path)
    const main = page.getByRole('main')
    await expect(page).toHaveTitle(/^Pfadi Nünenen - ./)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
    for (const text of content) {
      await expect(
        main
          .getByText(ignoringSpaces(text))
          .or(main.getByAltText(text))
          .first(),
      ).toBeVisible()
    }
    await expect(main).not.toContainText(/undefined|null|Invalid Date/)
    await expect(page.locator('img:not([alt])')).toHaveCount(0)
  })
}

for (const path of ['/home', '/abteilung/pfadistufe', '/blog/papiersammlung']) {
  test(`${path} has a working social preview`, async ({ page, request }) => {
    await page.goto(path)
    const meta = (property: string) =>
      page.locator(`meta[property="${property}"]`).getAttribute('content')
    const image = new URL((await meta('og:image')) ?? '')
    const response = await request.get(image.pathname)
    expect(await meta('og:url')).toBe(`https://www.pfadi-nuenenen.ch${path}`)
    expect(image.origin).toBe('https://www.pfadi-nuenenen.ch')
    expect(response.headers()['content-type']).toBe('image/webp')
  })
}

const logo = 'https://www.pfadi-nuenenen.ch/img/nuenenen_logo.webp'
const defaultDescription =
  'Willkommen auf der Webseite der Pfadi Nünenen. Hier findest du alle Informationen über unsere Pfadfindergruppe, kommende Veranstaltungen, Mitgliedschaft und mehr.'

for (const [path, name, description, image] of [
  ['/home', 'Home', 'Beschreibung von Home', logo],
  ['/abteilung/pfadistufe', 'Pfadistufe', defaultDescription, logo],
  [
    '/blog/sommerlager',
    'Sommerlager im Testwald',
    'Zwei Wochen im Zelt',
    'http://localhost:41337/uploads/large_sarasani.webp',
  ],
  ['/blog/papiersammlung', 'Papiersammlung', defaultDescription, logo],
] as const) {
  test(`${path} has its own title and preview`, async ({ page }) => {
    await page.goto(path)
    const meta = (attribute: string) =>
      page.locator(`meta[${attribute}]`).getAttribute('content')
    await expect(page).toHaveTitle(`Pfadi Nünenen - ${name}`)
    expect(await meta('property="og:title"')).toBe(name)
    expect(await meta('name="description"')).toBe(description)
    expect(await meta('property="og:description"')).toBe(description)
    expect(await meta('property="og:image"')).toBe(image)
  })
}

const imageUrls = (image: HTMLImageElement) =>
  [
    image.getAttribute('src'),
    ...image.srcset.split(', ').map((candidate) => candidate.split(' ')[0]),
  ].filter((url): url is string => !!url)

test('/home loads CMS images through the image optimizer', async ({
  page,
  request,
}) => {
  await page.goto('/home')
  for (const image of await page.locator('img').all()) {
    for (const url of await image.evaluate(imageUrls)) {
      expect(url).toMatch(/^\/(?!\/)/)
    }
  }

  const cmsImages = page.locator('img[src*="/uploads/"]')
  await expect(cmsImages).toHaveCount(6)
  for (const image of await cmsImages.all()) {
    await expect(image).toHaveAttribute('src', /^\/_ipx\//)
    await expect(image).toHaveAttribute('width', '800')
    await expect(image).toHaveAttribute('height', '600')
    for (const url of await image.evaluate(imageUrls)) {
      const response = await request.get(url)
      expect(response.headers()['content-type'], url).toBe('image/webp')
    }
  }
  const firstSlide = page
    .getByRole('button', { name: 'Lagerfeuer' })
    .getByRole('img')
  await expect
    .poll(() =>
      firstSlide.evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0)
})

for (const [path, name, href] of [
  ['/home', 'Dachverband', 'https://example.org/'],
  ['/home', 'Datenschutz', '/datenschutz'],
  ['/abteilung', 'Wolfsstufe', '/abteilung/wolfsstufe'],
  ['/infos', 'Packliste.pdf', 'https://files.example.org/Packliste.pdf'],
  ['/pfadiheim', 'Heim reservieren', 'https://reservation.example.org/'],
  ['/mitmachen', 'Schreib uns', '/kontakt'],
  [
    '/abteilung/pfadistufeinfos',
    'Programm.pdf',
    'https://files.example.org/Programm.pdf',
  ],
] as const) {
  test(`${path} links to ${name}`, async ({ page }) => {
    await page.goto(path)
    const link = page.getByRole('link', { name })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', href)
  })
}

for (const [scheme, variant] of [
  ['light', 'white'],
  ['dark', 'dark'],
] as const) {
  test(`/home loads its own images in ${scheme} mode`, async ({ page }) => {
    const failedImages: string[] = []
    page.on('response', (response) => {
      const request = response.request()
      const isOwnImage =
        request.resourceType() === 'image' &&
        new URL(request.url()).hostname === 'localhost'
      if (isOwnImage && response.status() !== 200) {
        failedImages.push(response.url())
      }
    })
    await page.emulateMedia({ colorScheme: scheme })
    await page.goto('/home')
    await page.getByRole('contentinfo').scrollIntoViewIfNeeded()
    for (const name of [
      'img/nuenenen_logo.webp',
      `svg/rocket_launch_${variant}.svg`,
      `svg/gantrisch_${variant}.svg`,
    ]) {
      await expect
        .poll(() =>
          page
            .locator('img')
            .evaluateAll(
              (images: HTMLImageElement[], name) =>
                images.some(
                  (image) =>
                    image.currentSrc.includes(name) && image.naturalWidth > 0,
                ),
              name,
            ),
        )
        .toBe(true)
    }
    expect(failedImages).toEqual([])
  })
}

test('the banner button scrolls to the blog', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL('/home')
  const blog = page.getByRole('heading', {
    name: ignoringSpaces('Neuigkeiten'),
  })
  await expect(blog).not.toBeInViewport()
  await page.getByRole('link', { name: 'Zum Blog' }).click()
  await expect(blog).toBeInViewport()
})

test('the Pfadiheim page embeds the reservation', async ({ page }) => {
  await page.goto('/pfadiheim')
  const calendar = page.frameLocator('[title="Unser Heim"]')
  await expect(calendar.getByText('Externe Seite')).toBeVisible()
})

const zoneBackgrounds = (zones: Locator) =>
  zones.evaluateAll((elements) =>
    elements.map((element) => [
      element.id,
      getComputedStyle(element).backgroundColor,
    ]),
  )
const pink = 'rgb(235, 196, 226)'

test('zones alternate their background', async ({ page }) => {
  await page.goto('/abteilung/pfadistufe')
  const zones = page.getByRole('main').locator(':scope > :not(#main)')
  expect(await zoneBackgrounds(zones)).toEqual([
    ['was-wir-machen', pink],
    ['schnitzeljagd', 'rgba(0, 0, 0, 0)'],
    ['leitung-pfadistufe', pink],
  ])
})

test('a document zone without files shows nothing', async ({ page }) => {
  await page.goto('/mitmachen')
  const main = page.getByRole('main')
  const zones = main.locator(':scope > :not(#main)')
  expect(await zoneBackgrounds(zones)).toEqual([
    ['schnuppern', pink],
    ['ausruestung', pink],
  ])
  await expect(main).not.toContainText(ignoringSpaces('Ohne Unterlagen'))
})

test('a blog without description keeps the gap above its filter', async ({
  page,
}) => {
  await page.goto('/datenschutz')
  const heading = page.getByRole('heading', { name: 'Blog', exact: true })
  const filter = page.getByRole('button', { name: 'Alle Posts anzeigen' })
  const headingBottom = await heading.evaluate(
    (element) => element.getBoundingClientRect().bottom,
  )
  const filterTop = await filter.evaluate(
    (element) => element.getBoundingClientRect().top,
  )
  expect(filterTop - headingBottom).toBeCloseTo(32, 0)
})

test('images are described in German or left to the link text', async ({
  page,
}) => {
  await page.goto('/home')
  for (const name of ['Instagram', 'Facebook', 'Github']) {
    await expect(page.getByRole('link', { name, exact: true })).toBeVisible()
  }
  await page.getByRole('button', { name: 'Biberstufe' }).click()
  await expect(
    page.getByAltText(
      'Ein Ausserirdischer zeigt, dass hier nichts gefunden wurde',
    ),
  ).toBeVisible()
})

test('a leader card reveals the email address', async ({ page }) => {
  await page.goto('/abteilung/pfadistufe')
  await page.getByRole('button', { name: 'Kim Beispiel, Kassier' }).hover()
  await expect(page.getByText('kim@example.org')).toBeVisible()
})

test('a Stufe page loads only its own leaders', async ({ request }) => {
  const payload = await request.get('/abteilung/pfadistufe/_payload.json')
  expect(payload.ok()).toBe(true)
  expect(await payload.text()).not.toContain('teams:')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('a section is visible', async ({ page }) => {
    await page.goto('/mitmachen')
    const main = page.getByRole('main')
    const title = main.getByRole('heading', {
      name: ignoringSpaces('Schnuppern'),
    })
    for (const content of [
      title,
      main.getByText('Komm vorbei'),
      main.getByAltText('schnuppertag'),
    ]) {
      await content.scrollIntoViewIfNeeded()
      await expect.poll(() => isShown(content)).toEqual([true])
    }
  })

  test('the camp illustration loads first', async ({ page }) => {
    await page.goto('/home')
    const camp = page.getByAltText(/^Illustration eines Pfadfinderlagers/)
    await expect(camp).toHaveAttribute('loading', 'eager')
    await expect(camp).toHaveAttribute('fetchpriority', 'high')
    await expect
      .poll(() => camp.evaluate((image: HTMLImageElement) => image.complete))
      .toBe(true)
  })

  test('the posts are visible', async ({ page }) => {
    await page.goto('/home')
    const posts = page.getByRole('link', { name: 'Artikel lesen' })
    await expect(posts).toHaveCount(3)
    for (const post of await posts.all()) {
      await post.scrollIntoViewIfNeeded()
      await expect(post).toHaveCSS('opacity', '1')
    }
  })
})

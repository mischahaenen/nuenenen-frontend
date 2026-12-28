import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { collections } from '../fixtures/content.mjs'
import { cmsOrigin, expect, test } from './fixtures'

const cmsRoutes = [
  ...collections.pages.map(({ url }) => `/${url}`),
  ...collections.steps.map(({ Slug }) => `/abteilung/${Slug}`),
  ...collections.blogs.flatMap(({ slug }) => (slug ? [`/blog/${slug}`] : [])),
]

const recipients = collections['contact-distribution-lists']

test('browsing never queries the CMS', async ({ page }) => {
  const cmsRequests: string[] = []
  page.on('request', (request) => {
    if (request.url().startsWith(cmsOrigin)) cmsRequests.push(request.url())
  })
  const menuLink = (name: string) =>
    page.getByRole('navigation').getByRole('link', { name, exact: true })
  const heading = (name: string) =>
    page.getByRole('heading', { level: 1, name, exact: true })

  await page.goto('/home')
  await menuLink('Mitmachen').click()
  await expect(heading('Willkommen bei Mitmachen')).toBeVisible()
  await menuLink('Abteilung').click()
  await page.getByRole('heading', { name: 'Pfadistufe', exact: true }).click()
  await expect(heading('Pfadistufe')).toBeVisible()
  await menuLink('Kontakt').click()
  await expect(page.getByRole('combobox')).toHaveValue('list-abteilung')
  await menuLink('Home').click()
  for (const name of ['Biberstufe', 'Wolfsstufe', 'Pfadistufe', 'Alle Posts']) {
    await page.getByRole('button', { name }).click()
  }
  await page.getByRole('link', { name: 'Waldtag der Wölfe' }).click()
  await expect(page.getByText('Spuren im Schnee')).toBeVisible()
  await page.goBack()
  await expect(heading('Willkommen bei Home')).toBeVisible()

  expect(cmsRequests).toEqual([])
})

test('pages load other payloads only on interaction', async ({ page }) => {
  const payloads: string[] = []
  page.on('request', (request) => {
    const { pathname } = new URL(request.url())
    if (pathname.endsWith('_payload.json')) payloads.push(pathname)
  })
  await page.goto('/home')
  await page.waitForLoadState('networkidle')
  expect(payloads.filter((path) => path !== '/home/_payload.json')).toEqual([])

  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Mitmachen', exact: true })
    .hover()
  await expect.poll(() => payloads).toContain('/mitmachen/_payload.json')
})

test('/ leads to /home', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL('/home')
  await expect(
    page.getByRole('heading', { level: 1, name: 'Willkommen bei Home' }),
  ).toBeVisible()
})

test('every CMS URL is prerendered', () => {
  expect(cmsRoutes).toContain('/haddock')
  for (const route of cmsRoutes) {
    for (const file of ['index.html', '_payload.json']) {
      expect(existsSync(join('.output/public', route, file)), route).toBe(true)
    }
  }
})

test('the sitemap lists every CMS URL', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text()
  const paths = [
    ...sitemap.matchAll(
      /<loc>https:\/\/www\.pfadi-nuenenen\.ch(\/[^<]*)<\/loc>/g,
    ),
  ].map(([, path]) => path)
  expect(paths.toSorted()).toEqual(cmsRoutes.toSorted())
})

test('robots.txt points to the sitemap', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('Sitemap: https://www.pfadi-nuenenen.ch/sitemap.xml')
})

test('the contact page carries no recipient address', async ({ request }) => {
  for (const file of ['/kontakt', '/kontakt/_payload.json']) {
    const body = await (await request.get(file)).text()
    for (const { Name, Email } of recipients) {
      expect(body, file).toContain(Name)
      expect(body, file).not.toContain(Email)
    }
  }
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the footer is visible', async ({ page }) => {
    await page.goto('/home')
    const footer = page.getByRole('contentinfo')
    await expect(
      footer.getByRole('link', { name: 'Dachverband' }),
    ).toBeVisible()
    await expect(footer.getByAltText('sponsor.webp')).toBeVisible()
  })
})

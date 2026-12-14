import type { Page } from '@playwright/test'
import { expect, ignoringSpaces, test } from './fixtures'

const linkedPages = {
  Home: '/home',
  Abteilung: '/abteilung',
  Aktivitäten: '/infos',
  Pfadiheim: '/pfadiheim',
  Mitmachen: '/mitmachen',
  Kontakt: '/kontakt',
}

const menuLink = (page: Page, name: string) =>
  page.getByRole('navigation').getByRole('link', { name, exact: true })

test('the menu opens every page', async ({ page }) => {
  await page.goto('/datenschutz')
  for (const [name, path] of Object.entries(linkedPages)) {
    await menuLink(page, name).click()
    await expect(page).toHaveURL(path)
    await expect(
      page.getByRole('heading', { name: `Willkommen bei ${name}` })
    ).toBeVisible()
  }
})

test('the section menu jumps to a section', async ({ page }) => {
  await page.goto('/kontakt')
  const toggle = page.getByRole('button', { name: /Abschnitte von Abteilung/ })
  const title = ignoringSpaces('Das sind wir')
  await expect(menuLink(page, 'Das sind wir')).toBeHidden()
  await toggle.press('Enter')
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await menuLink(page, 'Das sind wir').click()
  await expect(page).toHaveURL('/abteilung#das-sind-wir')
  await expect(page.getByRole('heading', { name: title })).toBeInViewport()
})

test('the menu opens and closes on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/home')
  for (const [name, path] of [
    ['Das sind wir', '/abteilung#das-sind-wir'],
    ['Kontakt', '/kontakt'],
  ] as const) {
    await expect(menuLink(page, name)).toBeHidden()
    await page.getByRole('button', { name: /navigation|menü/i }).click()
    await menuLink(page, name).click()
    await expect(page).toHaveURL(path)
    await expect(menuLink(page, name)).toBeHidden()
  }
})

test('the logo leads home', async ({ page }) => {
  await page.goto('/kontakt')
  await page.getByRole('link', { name: 'Logo der Pfadi Nünenen' }).click()
  await expect(page).toHaveURL('/home')
})

const followSkipLink = async (page: Page, path: string) => {
  await page.goto(path)
  await page.keyboard.press('Tab')
  await expect(page.getByText('Zum Hauptinhalt')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator(':target')).toBeVisible()
}

test('the skip link leads to the page content', ({ page }) =>
  followSkipLink(page, '/kontakt'))

test.fixme('PR 3: the skip link leads to the post content', ({ page }) =>
  followSkipLink(page, '/blog/waldtag')
)

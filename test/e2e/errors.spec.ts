import type { Page } from '@playwright/test'
import { expect, test } from './fixtures'

const expectError = async (page: Page, title: string) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
  await expect(page).toHaveTitle(`Pfadi Nünenen - ${title}`)
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
}

const expectWayHome = async (page: Page) => {
  await page.getByRole('link', { name: 'Zur Startseite' }).click()
  await expect(page).toHaveURL('/home')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Willkommen bei Home'
  )
}

for (const path of [
  '/gibt-es-nicht',
  '/abteilung/gibt-es-nicht',
  '/blog/gibt-es-nicht',
]) {
  test(`${path} is not found`, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.status()).toBe(404)
    await expectError(page, 'Seite nicht gefunden')
    await expect(page.getByRole('navigation')).toBeVisible()
    await expectWayHome(page)
  })
}

test('a CMS error shows the general error page', async ({ page }) => {
  const response = await page.goto('/cms-fehler')
  expect(response?.status()).toBe(503)
  await expectError(page, 'Etwas ist schiefgelaufen')
  await expect(page.getByRole('navigation')).toHaveCount(0)
  await expectWayHome(page)
})

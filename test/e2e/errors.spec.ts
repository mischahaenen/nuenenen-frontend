import type { Page } from '@playwright/test'
import { cmsOrigin, expect, test } from './fixtures'

const expectError = async (page: Page, title: string) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
  await expect(page).toHaveTitle(`Pfadi Nünenen - ${title}`)
  await expect(page.locator('html')).toHaveAttribute('lang', 'de')
}

const expectWayHome = async (page: Page) => {
  await page.getByRole('link', { name: 'Zur Startseite' }).click()
  await expect(page).toHaveURL('/home')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Willkommen bei Home',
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

test('the not-found page makes no CMS request', async ({ page }) => {
  const cmsRequests: string[] = []
  page.on('request', (request) => {
    if (request.url().startsWith(cmsOrigin)) cmsRequests.push(request.url())
  })
  await page.goto('/gibt-es-nicht')
  await expect(page).toHaveURL('/gibt-es-nicht')
  await expectError(page, 'Seite nicht gefunden')
  await expect(page.getByRole('contentinfo')).toBeVisible()
  expect(cmsRequests).toEqual([])
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the not-found page is visible', async ({ page }) => {
    const response = await page.goto('/gibt-es-nicht')
    expect(response?.status()).toBe(404)
    await expectError(page, 'Seite nicht gefunden')
    await expect(
      page.getByRole('link', { name: 'Zur Startseite' }),
    ).toBeVisible()
  })
})

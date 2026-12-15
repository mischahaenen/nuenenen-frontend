import type { Page } from '@playwright/test'
import { expect, test } from './fixtures'

const googleAnalyticsHosts = /(^|\.)(googletagmanager|google-analytics)\.com$/

const menuLink = (page: Page, name: string) =>
  page.getByRole('navigation').getByRole('link', { name, exact: true })

const visit = async (page: Page, path: string) => {
  await page.goto(path)
  await page.waitForLoadState('networkidle')
}

test('no page loads Google Analytics', async ({ page }) => {
  const analyticsRequests: string[] = []
  page.on('request', (request) => {
    if (googleAnalyticsHosts.test(new URL(request.url()).hostname)) {
      analyticsRequests.push(request.url())
    }
  })

  for (const path of [
    '/home',
    '/abteilung/pfadistufe',
    '/blog/sommerlager',
    '/kontakt',
  ]) {
    await visit(page, path)
  }
  await menuLink(page, 'Abteilung').click()
  await expect(page).toHaveURL('/abteilung')
  await page.getByRole('link', { name: 'Logo der Pfadi Nünenen' }).click()
  await expect(page).toHaveURL('/home')
  await page.waitForLoadState('networkidle')

  expect(analyticsRequests).toEqual([])
})

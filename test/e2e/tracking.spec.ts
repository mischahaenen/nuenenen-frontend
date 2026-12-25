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

const isRecaptchaRequest = (url: string) => {
  const { hostname, pathname } = new URL(url)
  return (
    /(^|\.)(gstatic\.com|recaptcha\.net)$/.test(hostname) ||
    (/(^|\.)google\.com$/.test(hostname) && pathname.startsWith('/recaptcha'))
  )
}

const recordRecaptchaRequests = (page: Page) => {
  const requests: string[] = []
  page.on('request', (request) => {
    if (isRecaptchaRequest(request.url())) requests.push(request.url())
  })
  return requests
}

test('only Kontakt loads reCAPTCHA', async ({ page }) => {
  const recaptchaRequests = recordRecaptchaRequests(page)

  for (const path of ['/home', '/abteilung/pfadistufe', '/blog/sommerlager']) {
    await visit(page, path)
  }
  await menuLink(page, 'Abteilung').click()
  await expect(page).toHaveURL('/abteilung')
  await page.waitForLoadState('networkidle')

  expect(recaptchaRequests).toEqual([])
})

test('Kontakt loads reCAPTCHA once', async ({ page }) => {
  const recaptchaRequests = recordRecaptchaRequests(page)

  await visit(page, '/kontakt')
  await menuLink(page, 'Abteilung').click()
  await expect(page).toHaveURL('/abteilung')
  await menuLink(page, 'Kontakt').click()
  await expect(page).toHaveURL('/kontakt')
  await expect(page.getByRole('combobox')).toHaveValue('list-abteilung')
  await page.waitForLoadState('networkidle')

  expect(recaptchaRequests).toEqual([
    expect.stringMatching(/\/recaptcha\/api\.js\?render=[\w-]{20,}$/),
  ])
})

test('Kontakt loads reCAPTCHA after navigating from Home', async ({ page }) => {
  const recaptchaRequests = recordRecaptchaRequests(page)

  await visit(page, '/home')
  await menuLink(page, 'Kontakt').click()
  await expect(page).toHaveURL('/kontakt')
  await page.waitForLoadState('networkidle')

  expect(recaptchaRequests).toEqual([
    expect.stringMatching(/\/recaptcha\/api\.js\?render=[\w-]{20,}$/),
  ])
})

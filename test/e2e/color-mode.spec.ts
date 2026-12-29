import type { Page } from '@playwright/test'
import { expect, test } from './fixtures'

const offers = { light: 'Dunkel-Modus gefällig?', dark: 'Hell-Modus gefällig?' }
const camps = {
  light: 'rocket_launch_white.svg',
  dark: 'rocket_launch_dark.svg',
}

const campSource = (page: Page) =>
  page
    .getByAltText(/^Illustration eines Pfadfinderlagers/)
    .evaluate((image: HTMLImageElement) => image.currentSrc)

for (const [system, chosen] of [
  ['light', 'dark'],
  ['dark', 'light'],
] as const) {
  test(`${chosen} replaces a ${system} system`, async ({ page }) => {
    const footer = page.getByRole('contentinfo')
    const modes = footer.locator('div', { hasText: /^\S+-Modus gefällig\?$/ })
    const background = () =>
      page.evaluate(() => getComputedStyle(document.body).backgroundColor)

    await page.emulateMedia({ colorScheme: system })
    await page.goto('/home')
    await expect(footer.getByText(offers[system])).toBeVisible()
    const systemBackground = await background()

    await modes
      .getByRole('listitem')
      .nth(chosen === 'light' ? 1 : 2)
      .click()
    await expect(footer.getByText(offers[chosen])).toBeVisible()
    await expect.poll(background).not.toBe(systemBackground)
    await expect.poll(() => campSource(page)).toContain(camps[chosen])

    await page.reload()
    await expect(footer.getByText(offers[chosen])).toBeVisible()
    await expect.poll(() => campSource(page)).toContain(camps[chosen])
    await modes.getByRole('listitem').first().click()
    await expect(footer.getByText(offers[system])).toBeVisible()
    await expect.poll(background).toBe(systemBackground)
  })
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  for (const [system, body, button] of [
    ['dark', 'rgb(13, 22, 36)', 'rgb(124, 13, 97)'],
    ['light', 'rgb(255, 255, 255)', 'rgb(22, 39, 64)'],
  ] as const) {
    test(`the page follows a ${system} system`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: system })
      await page.goto('/home')
      await expect(page.locator('body')).toHaveCSS('background-color', body)
      await expect(page.getByRole('link', { name: 'Zum Blog' })).toHaveCSS(
        'background-color',
        button,
      )
      await expect.poll(() => campSource(page)).toContain(camps[system])
    })
  }
})

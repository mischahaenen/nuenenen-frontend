import { expect, test } from './fixtures'

const offers = { light: 'Dunkel-Modus gefällig?', dark: 'Hell-Modus gefällig?' }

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

    await page.reload()
    await expect(footer.getByText(offers[chosen])).toBeVisible()
    await modes.getByRole('listitem').first().click()
    await expect(footer.getByText(offers[system])).toBeVisible()
    await expect.poll(background).toBe(systemBackground)
  })
}

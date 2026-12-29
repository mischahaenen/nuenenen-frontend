import { expect, test } from './fixtures'

declare global {
  interface Window {
    layoutShift: number
  }
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`/home does not shift while the camp loads in ${colorScheme} mode`, async ({
    page,
  }) => {
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    await page.route('**/svg/rocket_launch_*.svg', async (route) => {
      await held
      await route.continue()
    })
    await page.addInitScript(() => {
      window.layoutShift = 0
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & {
          value: number
          hadRecentInput: boolean
        })[]) {
          if (!entry.hadRecentInput) window.layoutShift += entry.value
        }
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.emulateMedia({ colorScheme })
    await page.goto('/home', { waitUntil: 'domcontentloaded' })

    const camp = page.getByAltText(/^Illustration eines Pfadfinderlagers/)
    const ratio = () =>
      camp.evaluate((image) => {
        const { width, height } = image.getBoundingClientRect()
        return width / height
      })
    expect(await ratio()).toBeCloseTo(4 / 3, 1)

    release()
    await expect
      .poll(() => camp.evaluate((image: HTMLImageElement) => image.complete))
      .toBe(true)
    expect(await ratio()).toBeCloseTo(4 / 3, 1)
    await expect(camp).toHaveCount(1)
    expect(await page.evaluate(() => window.layoutShift)).toBeLessThan(0.1)
  })
}

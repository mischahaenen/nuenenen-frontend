import { expect, test } from './fixtures'

const cspMeta = /<meta http-equiv="Content-Security-Policy" content="([^"]+)">/

const scriptSources = (html: string) => {
  const directives = (cspMeta.exec(html)?.[1] ?? '').split(';')
  const scriptSrc = directives.find((directive) =>
    directive.trim().startsWith('script-src '),
  )
  return scriptSrc?.trim().split(/\s+/).slice(1) ?? []
}

for (const path of [
  '/home',
  '/abteilung/pfadistufe',
  '/blog/sommerlager',
  '/kontakt',
  '/gibt-es-nicht',
]) {
  test(`${path} allows inline scripts only by hash`, async ({ request }) => {
    const sources = scriptSources(await (await request.get(path)).text())
    expect(sources).toContainEqual(expect.stringMatching(/^'sha256-.+'$/))
    expect(sources).not.toContain("'unsafe-inline'")
  })
}

test('no SPA fallback page is published', async ({ request }) => {
  expect((await request.get('/200.html')).status()).toBe(404)
})

test('the reservation calendar is sandboxed', async ({ page }) => {
  await page.goto('/pfadiheim')
  await expect(page.locator('iframe[title="Unser Heim"]')).toHaveAttribute(
    'sandbox',
    'allow-scripts allow-same-origin allow-forms allow-popups',
  )
})

import { expect, test } from './fixtures'

test('the gallery moves between images', async ({ page }) => {
  await page.goto('/home')
  const gallery = page.getByRole('region', { name: 'Bildergalerie' })
  const button = (name: string) => gallery.getByRole('button', { name })
  await expect(button('Lagerfeuer')).toBeInViewport()
  await button('Nächstes Bild').click()
  await expect(button('zelt')).toBeInViewport()
  await expect(button('Lagerfeuer')).toBeHidden()
  await button('Vorheriges Bild').click()
  await expect(button('Lagerfeuer')).toBeInViewport()
  await button('Vorheriges Bild').click()
  await expect(button('see')).toBeInViewport()
})

test('fullscreen works by click', async ({ page }) => {
  await page.goto('/home')
  const dialog = page.getByRole('dialog')
  await page.getByRole('button', { name: 'Lagerfeuer' }).click()
  await expect(dialog.getByAltText('Lagerfeuer')).toBeVisible()
  await dialog.getByRole('button', { name: 'Nächstes Bild' }).click()
  await expect(dialog.getByAltText('zelt')).toBeVisible()
  await dialog.getByRole('button', { name: 'schließen' }).click()
  await expect(dialog).toBeHidden()
})

test('fullscreen works by keyboard', async ({ page }) => {
  await page.goto('/home')
  const dialog = page.getByRole('dialog')
  const image = page.getByRole('button', { name: 'Lagerfeuer' })
  await image.press('Enter')
  await expect(dialog.getByAltText('Lagerfeuer')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(dialog.getByAltText('zelt')).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await expect(dialog.getByAltText('Lagerfeuer')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(image).toBeFocused()
})

test('a single image opens in fullscreen', async ({ page }) => {
  await page.goto('/infos')
  const dialog = page.getByRole('dialog')
  await page.getByRole('button', { name: 'gruppenfoto' }).click()
  await expect(dialog.getByAltText('gruppenfoto')).toBeVisible()
  await dialog.getByRole('button').click()
  await expect(dialog).toBeHidden()
})

test.fixme('PR 18: Escape closes a single image', async ({ page }) => {
  await page.goto('/infos')
  const dialog = page.getByRole('dialog')
  await page.getByRole('button', { name: 'gruppenfoto' }).click()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test('fullscreen offers an image as wide as a large screen', async ({
  page,
}) => {
  await page.goto('/home')
  await page.getByRole('button', { name: 'Lagerfeuer' }).click()
  const image = page.getByRole('dialog').getByAltText('Lagerfeuer')
  await expect(image).toBeVisible()
  const widths = (await image.getAttribute('srcset'))!
    .split(', ')
    .map((candidate) => parseInt(candidate.split(' ')[1]!))
  expect(Math.max(...widths)).toBeGreaterThanOrEqual(1536)
})

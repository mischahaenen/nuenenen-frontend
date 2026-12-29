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

test('closing fullscreen on another image focuses that image', async ({
  page,
}) => {
  await page.goto('/home')
  const dialog = page.getByRole('dialog')
  await page.getByRole('button', { name: 'Lagerfeuer' }).click()
  await expect(dialog.getByAltText('Lagerfeuer')).toBeVisible()
  await page.keyboard.press('ArrowRight')
  await expect(dialog.getByAltText('zelt')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('button', { name: 'zelt' })).toBeFocused()
})

test('a single image opens in fullscreen', async ({ page }) => {
  await page.goto('/infos')
  const dialog = page.getByRole('dialog')
  await page.getByRole('button', { name: 'gruppenfoto' }).click()
  await expect(dialog.getByAltText('gruppenfoto')).toBeVisible()
  await dialog.getByRole('button').click()
  await expect(dialog).toBeHidden()
})

test('Escape closes a single image', async ({ page }) => {
  await page.goto('/infos')
  const dialog = page.getByRole('dialog')
  const image = page.getByRole('button', { name: 'gruppenfoto' })
  await image.click()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(image).toBeFocused()
})

test('a swipe moves the gallery like the buttons', async ({ page }) => {
  await page.goto('/home')
  const gallery = page.getByRole('region', { name: 'Bildergalerie' })
  const button = (name: string) => gallery.getByRole('button', { name })
  await expect(button('Lagerfeuer')).toBeInViewport()
  await gallery
    .getByRole('list')
    .evaluate((track) => track.scrollTo({ left: 2 * track.clientWidth }))
  await expect(gallery.getByText('Bild 3 von 3')).toBeAttached()
  await expect(button('Lagerfeuer')).toBeHidden()
  await button('Nächstes Bild').click()
  await expect(button('Lagerfeuer')).toBeInViewport()
  await expect(button('see')).toBeHidden()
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

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('every image of the gallery can be scrolled to', async ({ page }) => {
    await page.goto('/home')
    const gallery = page.getByRole('region', { name: 'Bildergalerie' })
    const images = gallery.getByRole('listitem').getByRole('img')
    await expect(images).toHaveCount(3)
    await gallery.scrollIntoViewIfNeeded()
    await gallery
      .getByRole('list')
      .evaluate((track) => track.scrollTo({ left: track.scrollWidth }))
    await expect(images.last()).toBeInViewport({ ratio: 1 })
    await expect(images.first()).not.toBeInViewport()
  })
})

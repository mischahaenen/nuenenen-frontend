import type { Locator, Page } from '@playwright/test'
import { expect, isShown, test } from './fixtures'

const allPosts = [
  'Sommerlager im Testwald',
  'Waldtag der Wölfe',
  'Papiersammlung',
]

const expectPosts = async (page: Page, titles: string[]) => {
  const links = page.getByRole('link', { name: 'Artikel lesen' })
  await expect(links).toHaveCount(titles.length)
  if (titles[0]) await expect(links.first()).toContainText(titles[0])
  for (const title of titles) {
    await expect(links.filter({ hasText: title })).toBeVisible()
  }
}

const backgrounds = (buttons: Locator) =>
  buttons.evaluateAll((elements) =>
    Promise.all(
      elements.map(async (element) => {
        await Promise.all(
          element.getAnimations().map((animation) => animation.finished),
        )
        return getComputedStyle(element).backgroundColor
      }),
    ),
  )

test('every post is visible without scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/home')
  await expectPosts(page, allPosts)
  const links = page.getByRole('link', { name: 'Artikel lesen' })
  expect(await isShown(links)).toEqual(allPosts.map(() => true))
})

test('posts fade in while scrolling', async ({ page }) => {
  await page.goto('/home')
  const post = page.getByRole('link', { name: 'Artikel lesen' }).last()
  await expect(post).toHaveCSS('opacity', '0')
  await post.scrollIntoViewIfNeeded()
  await expect(post).toHaveCSS('opacity', '1')
})

test('the blog filters posts by Stufe', async ({ page }) => {
  await page.goto('/home#Blog')
  const filter = (name: string) => page.getByRole('button', { name })
  await expect(filter('Alle Posts')).toBeInViewport()
  await expectPosts(page, allPosts)
  await filter('Pfadistufe').click()
  await expectPosts(page, ['Sommerlager im Testwald'])
  await filter('Wolfsstufe').click()
  await expectPosts(page, ['Waldtag der Wölfe'])
  await filter('Biberstufe').click()
  await expectPosts(page, [])
  await expect(page.getByText('noch nichts veröffentlicht')).toBeVisible()
  await filter('Alle Posts').click()
  await expectPosts(page, allPosts)
})

test('the filter shows the chosen Stufe after quick clicks', async ({
  page,
}) => {
  await page.goto('/home#Blog')
  await page.getByRole('button', { name: 'Pfadistufe' }).click()
  await page.getByRole('button', { name: 'Wolfsstufe' }).click()
  await expectPosts(page, ['Waldtag der Wölfe'])
})

test('the chosen filter is announced as pressed', async ({ page }) => {
  await page.goto('/home#Blog')
  const filters = (pressed: boolean) =>
    page.getByRole('button', { name: /Posts.* anzeigen/, pressed })
  await expect(filters(true)).toHaveText('Alle')
  await page.getByRole('button', { name: 'Pfadistufe' }).click()
  await expect(filters(true)).toHaveText('Pfadistufe')
  await expect(filters(false)).toHaveText(['Alle', 'Biberstufe', 'Wolfsstufe'])
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the chosen filter stands out in ${colorScheme} mode`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme })
    await page.goto('/home#Blog')
    const filters = page.getByRole('button', { name: /Posts.* anzeigen/ })
    const chosen = filters.filter({ hasText: 'Pfadistufe' })
    const others = filters.filter({ hasNotText: 'Pfadistufe' })

    await expect(others).toHaveCount(3)
    await chosen.click()
    await expectPosts(page, ['Sommerlager im Testwald'])
    await page.mouse.move(0, 0)
    const chosenBackground = await backgrounds(chosen)
    expect(await backgrounds(others)).not.toContain(chosenBackground[0])
    await chosen.hover()
    await expect(page.locator('button:hover')).toHaveText('Pfadistufe')
    expect(await backgrounds(chosen)).toEqual(chosenBackground)
  })
}

test('a post opens from the blog and leads back', async ({ page }) => {
  await page.goto('/home')
  await page.getByRole('link', { name: 'Sommerlager im Testwald' }).click()
  await expect(page).toHaveURL('/blog/sommerlager')
  await expect(page.getByText('Zwei Wochen im Zelt')).toBeVisible()
  await page.getByRole('link', { name: 'Zurück' }).click()
  await expect(page).toHaveURL('/home')
})

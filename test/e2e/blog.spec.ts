import type { Page } from '@playwright/test'
import { expect, test } from './fixtures'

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

test('a post opens from the blog and leads back', async ({ page }) => {
  await page.goto('/home')
  await page.getByRole('link', { name: 'Sommerlager im Testwald' }).click()
  await expect(page).toHaveURL('/blog/sommerlager')
  await expect(page.getByText('Zwei Wochen im Zelt')).toBeVisible()
  await page.getByRole('link', { name: 'Zurück' }).click()
  await expect(page).toHaveURL('/home')
})

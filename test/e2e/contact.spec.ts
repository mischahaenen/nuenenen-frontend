import type { Page } from '@playwright/test'
import { expect, test } from './fixtures'

const message = {
  Firstname: 'Robin',
  Lastname: 'Muster',
  Email: 'robin@example.org',
  Message: 'Wann ist die nächste Übung?',
}

const recipient = (page: Page) => page.getByRole('combobox')
const submit = (page: Page) => page.getByText('Absenden').click()

const openFilledForm = async (page: Page, status = 200) => {
  const submissions: unknown[] = []
  await page.route('**/api/contacts', (route) => {
    submissions.push(route.request().postDataJSON())
    return route.fulfill({ status, json: {} })
  })
  await page.goto('/kontakt')
  await expect(recipient(page)).toHaveValue('list-abteilung')
  await page.getByLabel('Vorname').fill(message.Firstname)
  await page.getByLabel('Nachname').fill(message.Lastname)
  await page.getByLabel('Email').fill(message.Email)
  await page.getByLabel('Nachricht').fill(message.Message)
  return submissions
}

test('a message is sent to the chosen recipient', async ({ page }) => {
  const submissions = await openFilledForm(page)
  await recipient(page).selectOption('Wolfsstufe')
  await submit(page)
  await expect(page.getByText('Robin, deine Nachricht wurde')).toBeVisible()
  const formData = { ...message, contactOption: 'list-wolfsstufe', Score: 0 }
  expect(submissions).toEqual([{ data: { token: 'test-token', formData } }])
})

for (const field of ['Vorname', 'Nachname', 'Email', 'Nachricht']) {
  test(`a message without ${field} is not sent`, async ({ page }) => {
    const submissions = await openFilledForm(page)
    await page.getByLabel(field).clear()
    await submit(page)
    await expect(page.getByLabel(field)).toBeFocused()
    expect(submissions).toEqual([])
  })
}

test('a failed submission shows an error', async ({ page }) => {
  await openFilledForm(page, 500)
  await submit(page)
  await expect(page.getByText('konnte nicht übermittelt werden')).toBeVisible()
  await expect(page.getByLabel('Nachricht')).toHaveValue(message.Message)
})

test('a failed verification shows an error and sends nothing', async ({
  page,
}) => {
  await page.route(/\/recaptcha\/api\.js/, (route) => route.abort())
  const submissions = await openFilledForm(page)
  await submit(page)
  await expect(page.getByText('Verifizierung ist fehlgeschlagen')).toBeVisible()
  expect(submissions).toEqual([])
})

test('the form shows the reCAPTCHA notice', async ({ page }) => {
  await page.goto('/kontakt')
  const form = page.locator('form')
  await expect(
    form.getByText('Diese Seite ist durch reCAPTCHA geschützt.'),
  ).toBeVisible()
  for (const { name, href } of [
    {
      name: 'Datenschutzerklärung',
      href: 'https://policies.google.com/privacy',
    },
    { name: 'Nutzungsbedingungen', href: 'https://policies.google.com/terms' },
  ]) {
    const link = form.getByRole('link', { name })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', href)
  }
})

const abmelden = async (page: Page, path: string) => {
  await page.goto(path)
  await page.getByRole('link', { name: 'Abmelden' }).click()
  await expect(page).toHaveURL('/kontakt?stufe=pfadistufe')
  await expect(page.getByLabel('Nachricht')).toHaveValue(/ich komme nicht/)
  await expect(recipient(page)).toHaveValue('list-pfadistufe')
}

test('Abmelden on a Stufe prefills the form', ({ page }) =>
  abmelden(page, '/abteilung/pfadistufe'))

test('Abmelden on an Infos page prefills the form', ({ page }) =>
  abmelden(page, '/abteilung/pfadistufeinfos'))

test('an unknown Stufe keeps the Abteilung', async ({ page }) => {
  await page.goto('/kontakt?stufe=unbekannt')
  await expect(recipient(page)).toHaveValue('list-abteilung')
  await expect(page.getByLabel('Nachricht')).toHaveValue('')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('Abmelden links to the form with the Stufe', async ({ page }) => {
    await page.goto('/abteilung/pfadistufeinfos')
    await expect(page.getByRole('link', { name: 'Abmelden' })).toHaveAttribute(
      'href',
      '/kontakt?stufe=pfadistufe',
    )
  })

  test('the form preselects the Abteilung', async ({ page }) => {
    await page.goto('/kontakt')
    await expect(recipient(page)).toHaveValue('list-abteilung')
  })
})

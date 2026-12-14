import { test as base, type Locator, type Route } from '@playwright/test'

export { expect } from '@playwright/test'

const recaptcha = `window.grecaptcha = {
  ready: (callback) => callback(),
  render: () => 0,
  execute: () => Promise.resolve('test-token'),
}`

const stubThirdParty = (route: Route) => {
  const request = route.request()
  if (request.url().includes('/recaptcha/api.js')) {
    return route.fulfill({ contentType: 'text/javascript', body: recaptcha })
  }
  if (request.resourceType() === 'image') {
    return route.fulfill({ path: 'public/svg/gantrisch_white.svg' })
  }
  if (request.resourceType() === 'document') {
    return route.fulfill({ contentType: 'text/html', body: 'Externe Seite' })
  }
  return route.abort()
}

export const ignoringSpaces = (text: string) =>
  new RegExp([...text.replaceAll(' ', '')].join('\\s*'))

export const isShown = (locator: Locator) =>
  locator.evaluateAll((elements) =>
    elements.map((element) =>
      element.checkVisibility({ opacityProperty: true })
    )
  )

export const test = base.extend({
  page: async ({ context, page, javaScriptEnabled }, use) => {
    await context.route((url) => url.hostname !== 'localhost', stubThirdParty)
    await page.addInitScript(() =>
      localStorage.setItem('pfadi_nunenen_cookie_consent', 'true')
    )
    const goto = page.goto.bind(page)
    page.goto = async (...options) => {
      const response = await goto(...options)
      if (javaScriptEnabled === false) return response
      await page.waitForFunction(
        () => window.useNuxtApp?.().isHydrating === false
      )
      return response
    }
    await use(page)
  },
})

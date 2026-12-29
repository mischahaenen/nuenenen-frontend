import {
  test as base,
  expect,
  type BrowserContext,
  type Locator,
  type Route,
} from '@playwright/test'

declare global {
  interface Window {
    reportCspViolation?: (violation: string) => void
  }
}

export { expect }

export const cmsOrigin = 'http://localhost:41337'

const recaptchaSiteKey = '6Ld0QeYmAAAAAD1IoaQHoqvU7ucRUOwDEn_C0zaA'

const recaptcha = `window.grecaptcha = {
  ready: (callback) =>
    setTimeout(() => {
      window.grecaptcha.execute = (key, { action }) =>
        Promise.resolve(
          key === '${recaptchaSiteKey}' && action === 'submit'
            ? 'test-token'
            : 'wrong-call'
        )
      callback()
    }, 200),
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
      element.checkVisibility({ opacityProperty: true }),
    ),
  )

const recordCspViolations = async (context: BrowserContext) => {
  const violations: string[] = []
  await context.exposeBinding(
    'reportCspViolation',
    (_source, violation: string) => violations.push(violation),
  )
  await context.addInitScript(() => {
    document.addEventListener(
      'securitypolicyviolation',
      ({ effectiveDirective, blockedURI }) =>
        window.reportCspViolation?.(`${effectiveDirective} ${blockedURI}`),
    )
  })
  return violations
}

export const test = base.extend({
  page: async ({ context, page, javaScriptEnabled }, use) => {
    const cspViolations = await recordCspViolations(context)
    const hydrationErrors: string[] = []
    page.on('console', (message) => {
      if (/hydration/i.test(message.text())) {
        hydrationErrors.push(message.text())
      }
    })
    await context.route((url) => url.hostname !== 'localhost', stubThirdParty)
    await context.route(
      (url) => url.origin === cmsOrigin,
      (route) => route.abort(),
    )
    const goto = page.goto.bind(page)
    page.goto = async (...options) => {
      const response = await goto(...options)
      if (javaScriptEnabled === false) return response
      await page.waitForFunction(
        () => window.useNuxtApp?.().isHydrating === false,
      )
      return response
    }
    await use(page)
    expect(cspViolations).toEqual([])
    expect(hydrationErrors).toEqual([])
  },
})

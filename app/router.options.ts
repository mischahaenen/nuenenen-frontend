import type { RouterConfig } from '@nuxt/schema'
import type { RouterScrollBehavior } from 'vue-router'

type ScrollPosition = Awaited<ReturnType<RouterScrollBehavior>>

/** Wait until Nuxt has rendered the new page, plus one frame for layout. */
const afterPageRender = () =>
  new Promise<void>((resolve) => {
    useNuxtApp().hooks.hookOnce('page:finish', () =>
      requestAnimationFrame(() => resolve())
    )
  })

/**
 * vue-router ignores CSS `scroll-margin-top`, so pass it as an offset;
 * otherwise the section heading ends up hidden under the fixed header.
 */
const anchorPosition = (hash: string): ScrollPosition => {
  const el = document.getElementById(decodeURIComponent(hash.slice(1)))
  if (!el) return { top: 0, behavior: 'smooth' }

  const top = parseFloat(getComputedStyle(el).scrollMarginTop) || 0
  correctAfterScroll(el, top)
  return { el: hash, top, behavior: 'smooth' }
}

/**
 * Lazy images above the target load while we scroll and push the section
 * down. Once the scroll has ended, re-align if the section moved.
 */
const correctAfterScroll = (el: HTMLElement, offset: number) => {
  let done = false
  const correct = () => {
    if (done) return
    done = true
    window.removeEventListener('scrollend', correct)
    if (Math.abs(el.getBoundingClientRect().top - offset) > 4) {
      el.scrollIntoView({ behavior: 'smooth' }) // respects scroll-margin-top
    }
  }
  window.addEventListener('scrollend', correct, { once: true })
  // Fallback for browsers without `scrollend`
  setTimeout(correct, 1500)
}

export default <RouterConfig>{
  async scrollBehavior(to, from, savedPosition) {
    // When navigating to another page, its sections are not rendered yet when
    // the router wants to scroll, so `#anchor` links would only work on the
    // second click. Wait for the new page first.
    if (to.path !== from.path && (savedPosition || to.hash)) {
      await afterPageRender()
    }

    // Browser back/forward: restore the previous position
    if (savedPosition) return savedPosition

    if (to.hash) return anchorPosition(to.hash)

    return { top: 0, behavior: 'smooth' }
  },
}

import type { RouterConfig } from '@nuxt/schema'
import type { RouterScrollBehavior } from 'vue-router'

type ScrollPosition = Awaited<ReturnType<RouterScrollBehavior>>

const afterPageRender = () =>
  new Promise<void>((resolve) => {
    useNuxtApp().hooks.hookOnce('page:finish', () =>
      requestAnimationFrame(() => resolve())
    )
  })

const anchorPosition = (hash: string): ScrollPosition => {
  const el = document.getElementById(decodeURIComponent(hash.slice(1)))
  if (!el) return { top: 0, behavior: 'smooth' }

  const top = parseFloat(getComputedStyle(el).scrollMarginTop) || 0
  correctAfterScroll(el, top)
  return { el: hash, top, behavior: 'smooth' }
}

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
  setTimeout(correct, 1500)
}

export default <RouterConfig>{
  async scrollBehavior(to, from, savedPosition) {
    if (to.path !== from.path && (savedPosition || to.hash)) {
      await afterPageRender()
    }

    if (savedPosition) return savedPosition

    if (to.hash) return anchorPosition(to.hash)

    return { top: 0, behavior: 'smooth' }
  },
}

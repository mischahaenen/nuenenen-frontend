import { defineNuxtModule } from 'nuxt/kit'

const notFoundRoute = '/404-seite-nicht-gefunden'
const skippedRoutes = new Set(['/404.html', '/200.html'])

const withoutRenderedPath = (html: string) => {
  const payloadStart = html.indexOf('id="__NUXT_DATA__"')
  return (
    html.slice(0, payloadStart) +
    html.slice(payloadStart).replace(/"path":\d+,|,"path":\d+(?=})/, '')
  )
}

export default defineNuxtModule({
  meta: { name: 'not-found-page' },
  setup(_options, nuxt) {
    nuxt.hook('nitro:init', (nitro) => {
      nitro.hooks.hook('prerender:routes', (routes) => {
        routes.add(notFoundRoute)
      })
      nitro.hooks.hook('prerender:generate', (route) => {
        if (skippedRoutes.has(route.route)) route.skip = true
        if (route.route !== notFoundRoute || route.error?.statusCode !== 404)
          return
        route.error = undefined
        route.route = '/404.html'
        route.fileName = '404.html'
        route.contents = withoutRenderedPath(route.contents ?? '')
      })
    })
  },
})

import { defineNuxtModule } from 'nuxt/kit'

type CmsList = {
  data: Record<string, unknown>[]
  meta?: { pagination?: { pageCount: number } }
}

const collections = [
  { endpoint: 'pages', field: 'url', prefix: '/' },
  { endpoint: 'steps', field: 'Slug', prefix: '/abteilung/' },
  { endpoint: 'blogs', field: 'slug', prefix: '/blog/' },
]

const attempts = 3
const retryDelay = 1000

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const fetchList = async (url: string, endpoint: string): Promise<CmsList> => {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`status ${response.status}`)
      return (await response.json()) as CmsList
    } catch (error) {
      if (attempt === attempts) {
        throw new Error(`CMS unavailable: ${endpoint} (${error})`, {
          cause: error,
        })
      }
      await wait(retryDelay)
    }
  }
}

const listRoutes = async (
  baseUrl: string,
  { endpoint, field, prefix }: (typeof collections)[number],
) => {
  const routes: string[] = []
  for (let page = 1, pageCount = 1; page <= pageCount; page++) {
    const query = `fields[0]=${field}&pagination[page]=${page}&pagination[pageSize]=100`
    const list = await fetchList(
      `${baseUrl}/api/${endpoint}?${query}`,
      endpoint,
    )
    pageCount = list.meta?.pagination?.pageCount ?? 1
    for (const entry of list.data) {
      const value = entry[field]
      if (typeof value === 'string' && value) routes.push(prefix + value)
    }
  }
  return routes
}

export const listCmsRoutes = async (baseUrl: string) =>
  (
    await Promise.all(
      collections.map((collection) => listRoutes(baseUrl, collection)),
    )
  ).flat()

export default defineNuxtModule({
  meta: { name: 'cms-routes' },
  setup(_options, nuxt) {
    nuxt.hook('prerender:routes', async ({ routes }) => {
      const baseUrl = String(nuxt.options.runtimeConfig.public.strapiUrl)
      for (const route of await listCmsRoutes(baseUrl)) routes.add(route)
    })
  },
})

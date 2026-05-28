export default defineEventHandler(async () => {
  const strapiUrl = useRuntimeConfig().public.strapiUrl

  const time = async (label: string, fn: () => Promise<unknown>) => {
    const start = Date.now()
    try {
      await fn()
      return { label, ms: Date.now() - start, ok: true }
    } catch (e: any) {
      return { label, ms: Date.now() - start, ok: false, error: e?.message }
    }
  }

  const results = await Promise.all([
    time('navigation', () =>
      $fetch(`${strapiUrl}/api/navigation?populate=pages`, { timeout: 9000 })
    ),
    time('home page', () =>
      $fetch(
        `${strapiUrl}/api/pages?filters[url][$eq]=home&populate[pageZone][populate]=*`,
        { timeout: 9000 }
      )
    ),
    time('steps', () =>
      $fetch(
        `${strapiUrl}/api/steps?sort=id:asc&fields[0]=Name&fields[1]=Slug&fields[2]=Description&populate=logo`,
        { timeout: 9000 }
      )
    ),
  ])

  return { strapiUrl, calls: results }
})

type Query = Record<string, string | number>
type FetchOptions = NonNullable<Parameters<typeof $fetch>[1]>

export const strapiFetch = <T>(endpoint: string, options: FetchOptions = {}) =>
  $fetch<T>(endpoint, {
    baseURL: `${useRuntimeConfig().public.strapiUrl}/api`,
    retry: 2,
    retryDelay: 1000,
    timeout: 7000,
    ...options,
  })

export const useStrapi = async <T, R = T>(
  endpoint: string,
  query: Query = {},
  transform: (data: T) => R = (data) => data as unknown as R,
) => {
  const { data, error } = await useAsyncData(
    `${endpoint}:${JSON.stringify(query)}`,
    () => strapiFetch<{ data: T }>(endpoint, { query }),
    { transform: (response) => transform(response.data) },
  )
  if (error.value) {
    throw createError({
      statusCode: 503,
      statusMessage: `CMS unavailable: ${endpoint}`,
      fatal: true,
    })
  }
  return data
}

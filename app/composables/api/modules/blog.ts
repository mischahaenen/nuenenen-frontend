import { useMemoize } from '@vueuse/core'
import { createQuery, fetchFromApi } from '../core/client'
import type { PostsResponse } from '~/types/post'

export const useBlogApi = () => {
  const getBlogPosts = useMemoize(async () => {
    const query = createQuery({
      populate: '*',
      sort: 'createdAt:desc',
      pagination: { pageSize: 100 },
    })

    return await fetchFromApi<PostsResponse>(`blogs?${query}`)
  })

  const getBlogPost = useMemoize(async (slug: string) => {
    const query = createQuery({
      populate: '*',
      filters: {
        slug: { $eq: slug },
      },
    })

    return await fetchFromApi<PostsResponse>(`blogs?${query}`)
  })

  return {
    getBlogPosts,
    getBlogPost,
  }
}

import type { BlocksContent } from 'vue-strapi-blocks-renderer'
import type { Image } from './image'
import type { Step } from './step'

export type Post = {
  id: number
  title: string
  description: BlocksContent | null
  step: Omit<Step, 'logo' | 'pageZone'> | null
  createdAt: string
  slug: string | null
  images: Image[] | null
}

export type PostsResponse = {
  data: Post[]
  meta: {
    pagination: {
      page: number
      pageSize: number
      pageCount: number
      total: number
    }
  }
}

import type { BlocksContent } from 'vue-strapi-blocks-renderer'
import type { Image } from './image'
import type { Step } from './step'

export type Post = {
  id: number
  title: string
  description: BlocksContent | null
  step: Step | null
  createdAt: string
  slug: string | null
  images: Image[] | null
}

import type { Image } from './image'
import type { PageZone } from './pageZone'

export type Step = {
  id: number
  Name: string
  Slug: string
  Description: string
  logo: Image
  pageZone: PageZone
}

export type StepResponse = {
  data: Step[]
  meta: {
    pagination: {
      page: number
      pageSize: number
      pageCount: number
      total: number
    }
  }
}

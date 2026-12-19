import type { PageZone } from './pageZone'

export type Page = {
  id: number
  title: string
  description: string
  slug: string
  url: string
  ActionButtonName: string | null
  ActionButtonLink: string | null
  ShowSectionsInMenu?: boolean | null
  pageZone: PageZone
  createdAt: string
  updatedAt: string
  publishedAt: string
}

export type PageResponse = {
  data: Page[]
  meta: {
    pagination: {
      page: number
      pageSize: number
      pageCount: number
      total: number
    }
  }
}

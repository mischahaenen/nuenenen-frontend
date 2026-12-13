import { useMemoize } from '@vueuse/core'
import { createQuery, fetchFromApi } from '../core/client'
import type { Page } from '~/types/page'
import { getMenuSections, type MenuSection } from '~/utils/sectionAnchors'

export type NavigationPage = Pick<Page, 'id' | 'slug' | 'url'> & {
  sections: MenuSection[]
}

export type NavigationResponse = {
  data: { pages: NavigationPage[] }
}

type RawNavigationResponse = {
  data: { pages: Page[] }
}

// Navigation
export const useNavigationApi = () => {
  const getNavigation = useMemoize(async (): Promise<NavigationResponse> => {
    // `pageZone: true` only returns the components' plain fields (no media or
    // relations), which is enough to get the section titles.
    const query = createQuery({
      populate: { pages: { populate: { pageZone: true } } },
    })
    const res = await fetchFromApi<RawNavigationResponse>(`navigation?${query}`)

    // Keep only what the menu needs, so the page payload stays small.
    return {
      data: {
        pages: (res.data?.pages ?? []).map((page) => ({
          id: page.id,
          slug: page.slug,
          url: page.url,
          sections: page.ShowSectionsInMenu
            ? getMenuSections(page.pageZone)
            : [],
        })),
      },
    }
  })

  return {
    getNavigation,
  }
}

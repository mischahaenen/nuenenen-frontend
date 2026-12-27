const RESERVED_IDS = new Set(['main', 'blog', 'contact'])
const FIXED_IDS: Record<string, string> = {
  'pages.blog': 'Blog',
}

type AnchorZone = { __component?: string; Title?: string | null }

export const slugifyTitle = (title: string): string =>
  title
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const getSectionAnchors = (
  zones: AnchorZone[] | null | undefined,
): (string | null)[] => {
  const used = new Set<string>()

  return (zones ?? []).map((zone) => {
    const fixed = zone.__component && FIXED_IDS[zone.__component]
    if (fixed && !used.has(fixed)) {
      used.add(fixed)
      return fixed
    }

    const base = zone.Title ? slugifyTitle(zone.Title) : ''
    if (!base) return null

    let anchor = RESERVED_IDS.has(base) ? `${base}-section` : base
    let n = 2
    while (used.has(anchor)) anchor = `${base}-${n++}`
    used.add(anchor)
    return anchor
  })
}

export type MenuSection = { title: string; anchor: string }

export const getMenuSections = (
  zones: AnchorZone[] | null | undefined,
): MenuSection[] => {
  const anchors = getSectionAnchors(zones)
  return (zones ?? []).flatMap((zone, i) => {
    const anchor = anchors[i]
    return anchor && zone.Title ? [{ title: zone.Title, anchor }] : []
  })
}

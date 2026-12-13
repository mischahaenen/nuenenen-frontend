const RESERVED_IDS = new Set(['main', 'blog', 'contact'])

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
  zones: { Title?: string | null }[] | null | undefined
): (string | null)[] => {
  const used = new Set<string>()

  return (zones ?? []).map((zone) => {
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
  zones: { Title?: string | null }[] | null | undefined
): MenuSection[] => {
  const anchors = getSectionAnchors(zones)
  return (zones ?? []).flatMap((zone, i) => {
    const anchor = anchors[i]
    return anchor && zone.Title ? [{ title: zone.Title, anchor }] : []
  })
}

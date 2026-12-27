import type { BlocksContent } from 'vue-strapi-blocks-renderer'

const maxLength = 160

type InlineNode = { text?: string; children?: InlineNode[] }

const plainText = (nodes: InlineNode[]): string =>
  nodes.map((node) => node.text ?? plainText(node.children ?? [])).join('')

const cutAtWord = (text: string) => {
  if (text.length <= maxLength) return text
  const lastSpace = text.lastIndexOf(' ', maxLength)
  return `${text.slice(0, lastSpace > 0 ? lastSpace : maxLength)}…`
}

export const getExcerpt = (content: BlocksContent | null) => {
  const text = (content ?? [])
    .flatMap((block) => (block.type === 'paragraph' ? [block.children] : []))
    .map((children) => plainText(children).replace(/\s+/g, ' ').trim())
    .find(Boolean)
  return text && cutAtWord(text)
}

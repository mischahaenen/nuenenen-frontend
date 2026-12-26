import type { BlocksContent } from 'vue-strapi-blocks-renderer'

type BlockNode = { text?: string; children?: BlockNode[] }

const extractText = (nodes: BlockNode[]): string =>
  nodes.map((node) => node.text ?? extractText(node.children ?? [])).join(' ')

const extractTextFromBlocks = (blocks: BlocksContent): string =>
  Array.isArray(blocks) ? extractText(blocks) : ''

export const useReadingTime = () => {
  const calculateBlocksReadingTime = (
    content: BlocksContent | string,
    wordsPerMinute = 200,
  ): number => {
    if (!content) return 1

    let text = ''

    if (typeof content === 'string') {
      text = content.replace(/<[^>]*>/g, '').trim()
    } else if (Array.isArray(content)) {
      text = extractTextFromBlocks(content)
    }

    const words = text.split(/\s+/).filter((word) => word.length > 0).length
    return Math.max(1, Math.ceil(words / wordsPerMinute))
  }

  return {
    calculateBlocksReadingTime,
    extractTextFromBlocks,
  }
}

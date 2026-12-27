// @vitest-environment node
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { listCmsRoutes } from '../../modules/cms-routes'

const results: Record<string, Record<string, string | null>[][]> = {
  pages: [[{ url: 'home' }], [{ url: 'haddock' }]],
  steps: [[{ Slug: 'Biberstufe' }]],
  blogs: [[{ slug: 'waldtag' }, { slug: null }]],
}

const requestedFields: Record<string, string[]> = {}
let blogsFailed = false

const server = createServer((request, response) => {
  const { pathname, searchParams } = new URL(request.url ?? '', 'http://cms')
  const collection = pathname.replace('/api/', '')
  requestedFields[collection] = searchParams.getAll('fields[0]')
  if (collection === 'blogs' && !blogsFailed) {
    blogsFailed = true
    response.writeHead(503).end()
    return
  }
  const pages = results[collection] ?? []
  const page = Number(searchParams.get('pagination[page]'))
  const meta =
    collection === 'steps'
      ? undefined
      : { pagination: { page, pageCount: pages.length } }
  response
    .writeHead(200, { 'Content-Type': 'application/json' })
    .end(JSON.stringify({ data: pages[page - 1] ?? [], meta }))
})

let baseUrl = ''

beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, resolve))
  baseUrl = `http://localhost:${(server.address() as AddressInfo).port}`
})

afterAll(() => {
  server.close()
})

test('lists every page, step and post with a slug, across result pages', async () => {
  expect(await listCmsRoutes(baseUrl)).toEqual([
    '/home',
    '/haddock',
    '/abteilung/Biberstufe',
    '/blog/waldtag',
  ])
  expect(requestedFields).toEqual({
    pages: ['url'],
    steps: ['Slug'],
    blogs: ['slug'],
  })
  expect(blogsFailed).toBe(true)
})

test('fails the build when the CMS stays unavailable', async () => {
  await expect(listCmsRoutes('http://localhost:1')).rejects.toThrow(
    'CMS unavailable',
  )
}, 10000)

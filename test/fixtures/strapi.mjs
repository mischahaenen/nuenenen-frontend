import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { collections } from './content.mjs'

const relations = [
  'pages',
  'pageZone',
  'logo',
  'images',
  'files',
  'leaders',
  'steps',
  'step',
  'Document',
  'Image',
  'Images',
  'Links',
]

const populateRequests = (params) =>
  [...params]
    .filter(([key]) => key.startsWith('populate'))
    .map(([key, value]) => ({
      path: [...key.matchAll(/\[([^\]]+)\]/g)]
        .map(([, name]) => name)
        .filter((name) => name !== 'populate'),
      value,
    }))

const populateFragments = (items, fragments) =>
  items.flatMap((item) => {
    const matching = fragments
      .filter(({ path }) => path[1] === item.__component)
      .map(({ path, value }) => ({ path: path.slice(2), value }))
    return matching.length ? [populate(item, matching)] : []
  })

const populate = (value, requests) => {
  const fragments = requests.filter(({ path }) => path[0] === 'on')
  if (Array.isArray(value) && fragments.length)
    return populateFragments(value, fragments)
  if (Array.isArray(value)) return value.map((item) => populate(item, requests))
  if (!value) return value
  return Object.fromEntries(
    Object.entries(value).flatMap(([field, child]) => {
      if (!relations.includes(field)) return [[field, child]]
      const matching = requests.filter(({ path, value }) =>
        ['*', field].includes(path[0] ?? value),
      )
      const nested = matching
        .filter(({ path }) => path.length)
        .map(({ path, value }) => ({ path: path.slice(1), value }))
      return matching.length ? [[field, populate(child, nested)]] : []
    }),
  )
}

const matchesFilters = (entry, params) =>
  [...params]
    .filter(([key]) => key.startsWith('filters') && key.endsWith('[$eq]'))
    .every(([key, value]) => {
      const path = [...key.matchAll(/\[(\w+)\]/g)].map(([, name]) => name)
      return path.reduce((field, name) => field?.[name], entry) === value
    })

const sort = (entries, params) => {
  const [field, order] = (params.get('sort') ?? 'id:asc').split(':')
  const direction = order === 'desc' ? -1 : 1
  return entries.toSorted((a, b) =>
    a[field] > b[field] ? direction : -direction,
  )
}

const requestedFields = (params) =>
  [...params]
    .filter(([key]) => key === 'fields' || /^fields\[\d+\]$/.test(key))
    .flatMap(([, value]) => value.split(','))

const select = (entry, fields) =>
  fields.length
    ? Object.fromEntries(
        Object.entries(entry).filter(
          ([field]) =>
            ['id', 'documentId', ...fields].includes(field) ||
            relations.includes(field),
        ),
      )
    : entry

const paginate = (entries, params) => {
  const page = Number(params.get('pagination[page]') ?? 1)
  const pageSize = Number(params.get('pagination[pageSize]') ?? 25)
  const total = entries.length
  return {
    entries: entries.slice((page - 1) * pageSize, page * pageSize),
    pagination: {
      page,
      pageSize,
      pageCount: Math.ceil(total / pageSize),
      total,
    },
  }
}

const find = (content, params) => {
  const fields = requestedFields(params)
  const requests = populateRequests(params)
  if (!Array.isArray(content)) {
    return { data: populate(select(content, fields), requests), meta: {} }
  }
  const matching = sort(content, params).filter((entry) =>
    matchesFilters(entry, params),
  )
  const { entries, pagination } = paginate(matching, params)
  const data = entries.map((entry) => populate(select(entry, fields), requests))
  return { data, meta: { pagination } }
}

const failing = process.env.FIXTURE_FAIL?.split(',') ?? []

const respond = ({ method, url }) => {
  if (method === 'OPTIONS') return [204]
  if (method !== 'GET') return [405, { error: 'The fixture CMS is read-only' }]
  const { pathname, searchParams } = new URL(url, 'http://localhost')
  const name = pathname.replace('/api/', '')
  if (failing.includes(name)) return [500, { error: 'FIXTURE_FAIL' }]
  const content = collections[name]
  return content ? [200, find(content, searchParams)] : [404, { data: null }]
}

const photo = readFileSync(new URL('photo.webp', import.meta.url))

createServer((request, response) => {
  if (request.url.startsWith('/uploads/')) {
    response.writeHead(200, { 'Content-Type': 'image/webp' })
    return response.end(photo)
  }
  const [status, body] = respond(request)
  response.writeHead(status, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  })
  response.end(body && JSON.stringify(body))
}).listen(process.env.PORT)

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
      path: key.match(/\w+/g).filter((name) => name !== 'populate'),
      value,
    }))

const populate = (value, requests) => {
  if (Array.isArray(value)) return value.map((item) => populate(item, requests))
  if (!value) return value
  return Object.fromEntries(
    Object.entries(value).flatMap(([field, child]) => {
      if (!relations.includes(field)) return [[field, child]]
      const matching = requests.filter(({ path, value }) =>
        ['*', field].includes(path[0] ?? value)
      )
      const nested = matching
        .filter(({ path }) => path.length)
        .map(({ path, value }) => ({ path: path.slice(1), value }))
      return matching.length ? [[field, populate(child, nested)]] : []
    })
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
    a[field] > b[field] ? direction : -direction
  )
}

const find = (content, params) => {
  const entries = Array.isArray(content)
    ? sort(content, params).filter((entry) => matchesFilters(entry, params))
    : content
  return { data: populate(entries, populateRequests(params)) }
}

const respond = ({ method, url }) => {
  if (method === 'OPTIONS') return [204]
  if (method !== 'GET') return [405, { error: 'The fixture CMS is read-only' }]
  if (url.includes('cms-fehler')) return [500, { data: null }]
  const { pathname, searchParams } = new URL(url, 'http://localhost')
  const content = collections[pathname.replace('/api/', '')]
  return content ? [200, find(content, searchParams)] : [404, { data: null }]
}

createServer((request, response) => {
  const [status, body] = respond(request)
  response.writeHead(status, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  })
  response.end(body && JSON.stringify(body))
}).listen(process.env.PORT)

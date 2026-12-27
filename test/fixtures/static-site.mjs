import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join, normalize } from 'node:path'

const root = join(process.cwd(), '.output/public')

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
}

const isFile = (path) =>
  stat(path).then(
    (stats) => stats.isFile(),
    () => false,
  )

const resolveFile = async (pathname) => {
  const path = join(root, normalize(pathname))
  if (!path.startsWith(root)) return null
  for (const candidate of [path, join(path, 'index.html')]) {
    if (await isFile(candidate)) return candidate
  }
  return null
}

createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost')
  const file = await resolveFile(pathname)
  const path = file ?? join(root, '404.html')
  response.writeHead(file ? 200 : 404, {
    'Content-Type': contentTypes[extname(path)] ?? 'application/octet-stream',
  })
  createReadStream(path).pipe(response)
}).listen(process.env.PORT ?? 3000)

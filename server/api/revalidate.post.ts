import { timingSafeEqual } from 'node:crypto'

export default defineEventHandler(async (event) => {
  const { strapiWebhookSecret, vercelDeployHookUrl } = useRuntimeConfig(event)

  if (!strapiWebhookSecret || !vercelDeployHookUrl) {
    throw createError({ statusCode: 503, statusMessage: 'Not configured' })
  }

  const provided = getHeader(event, 'X-Webhook-Secret') ?? ''
  const expected = Buffer.from(strapiWebhookSecret)
  const actual = Buffer.from(provided)

  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const hookRes = await fetch(vercelDeployHookUrl, { method: 'POST' })
  if (!hookRes.ok) {
    throw createError({ statusCode: 502, statusMessage: 'Deploy hook failed' })
  }

  return { triggered: true }
})

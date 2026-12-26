interface Grecaptcha {
  ready: (callback: () => void) => void
  execute: (siteKey: string, options: { action: string }) => Promise<string>
}

declare global {
  interface Window {
    grecaptcha?: Grecaptcha
  }
}

let scriptSettled: Promise<void> | undefined

const loadScript = (src: string) =>
  new Promise<void>((resolve) => {
    const script = document.createElement('script')
    script.src = src
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => resolve()
    document.head.append(script)
  })

const executeRecaptcha = (siteKey: string) =>
  new Promise<string>((resolve, reject) => {
    const { grecaptcha } = window
    if (!grecaptcha) throw new Error('reCAPTCHA is not available')
    grecaptcha.ready(() => {
      grecaptcha.execute(siteKey, { action: 'submit' }).then(resolve, reject)
    })
  })

export const useRecaptcha = () => {
  const { recaptchaSiteKey } = useRuntimeConfig().public

  onMounted(() => {
    scriptSettled ??= loadScript(
      `https://www.google.com/recaptcha/api.js?render=${recaptchaSiteKey}`,
    )
  })

  return async () => {
    await scriptSettled
    return await executeRecaptcha(recaptchaSiteKey)
  }
}

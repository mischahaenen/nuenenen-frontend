export default defineNuxtPlugin(() => {
  const error = useError()
  // @ts-expect-error only a plain copy, not the NuxtError, survives the payload
  if (error.value) error.value = { ...error.value }
})

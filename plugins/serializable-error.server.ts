export default defineNuxtPlugin(() => {
  const error = useError()
  if (error.value) error.value = { ...error.value }
})

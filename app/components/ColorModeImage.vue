<template>
  <picture>
    <source :srcset="dark" :media="darkMedia" />
    <img
      :src="light"
      :width="width"
      :height="height"
      :alt="alt"
      :loading="loading"
      :fetchpriority="fetchpriority"
    />
  </picture>
</template>

<script setup lang="ts">
defineProps<{
  light: string
  dark: string
  width: number
  height: number
  alt: string
  loading?: 'eager' | 'lazy'
  fetchpriority?: 'high' | 'low' | 'auto'
}>()

const systemDark = '(prefers-color-scheme: dark)'
const mediaFor = { dark: 'all', light: 'not all' } as Record<string, string>

const colorMode = useColorMode()
const darkMedia = ref(systemDark)
const follow = () => {
  darkMedia.value = mediaFor[colorMode.preference] ?? systemDark
}

onMounted(follow)
watch(() => colorMode.preference, follow)
</script>

<style scoped>
img {
  display: block;
  width: 100%;
  height: auto;
}
</style>

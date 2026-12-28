<template>
  <NuxtImg
    :src="image.url"
    :width="image.width"
    :height="image.height"
    :alt="image.alternativeText || image.name"
    :sizes="sizes"
    loading="lazy"
  />
</template>

<script setup lang="ts">
defineProps<{
  image: Image
  sizes: string
}>()
</script>

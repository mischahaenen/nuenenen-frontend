<template>
  <ImageGallery :images="zone.images" />
</template>

<script setup lang="ts">
defineProps<{
  zone: ImageZone
  index: number
}>()
</script>

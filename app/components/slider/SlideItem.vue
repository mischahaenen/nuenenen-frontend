<template>
  <figure class="slide" :class="{ active: isActive }" :aria-hidden="!isActive">
    <div class="image-container">
      <StrapiImage
        class="slide-image"
        :image="image"
        :loading="index === 0 ? 'eager' : 'lazy'"
        sizes="xs:100vw md:768px"
        :tabindex="isActive ? 0 : -1"
        role="button"
        :aria-label="`${
          image.alternativeText || image.name
        } - Klicken für Vollbildmodus`"
        style="cursor: pointer"
        @click="$emit('open-fullscreen')"
        @keydown.enter="$emit('open-fullscreen')"
        @keydown.space="$emit('open-fullscreen')"
      />
    </div>
  </figure>
</template>

<script setup lang="ts">
defineProps<{
  image: Image
  index: number
  isActive: boolean
}>()

defineEmits<{
  'open-fullscreen': []
}>()
</script>

<style scoped lang="scss">
.image-container {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: hidden;
}

.slide-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}
</style>

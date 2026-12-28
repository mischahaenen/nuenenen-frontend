<template>
  <figure
    class="single-image"
    role="img"
    :aria-label="image.alternativeText || image.name"
  >
    <div class="image-container">
      <StrapiImage
        class="slide-image"
        :image="image"
        loading="eager"
        sizes="xs:100vw md:768px"
        role="button"
        :aria-label="`${
          image.alternativeText || image.name
        } - Klicken für Vollbildmodus`"
        style="cursor: pointer"
        tabindex="0"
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

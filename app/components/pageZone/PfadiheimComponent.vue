<template>
  <TitleComponent :title="zone.Title" :index="index"></TitleComponent>
  <RichTextComponent :content="zone.Description"></RichTextComponent>
  <h3>Reserviere das Pfadiheim</h3>
  <iframe
    class="iframe-content"
    :src="props.zone.iFrame"
    :title="props.zone.Title ?? undefined"
    sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
    referrerpolicy="strict-origin-when-cross-origin"
    loading="lazy"
  ></iframe>
  <h3 v-if="zone.images?.length">Impressionen</h3>
  <ImageGallery :images="zone.images" />
</template>

<script setup lang="ts">
const props = defineProps<{
  index: number
  zone: IFrameZone
}>()
</script>

<style scoped>
.iframe-content {
  width: 100%;
  height: 460px;
  overflow: clip visible;
  border: none;
  background-color: var(--color-white);
  border-radius: 10px;
}

@media screen and (max-width: 600px) {
  .iframe-content {
    height: 260px;
  }
}
</style>

<template>
  <h2 v-if="props.index % 2 !== 0" class="title">
    {{ props.title }}
  </h2>
  <h2 v-else class="title">
    {{ words.leading }}<span class="highlight">{{ words.last }}</span>
  </h2>
</template>

<script setup lang="ts">
const props = defineProps<{ title: string | null; index: number }>()

const words = computed(() => {
  const title = props.title ?? ''
  const end = title.lastIndexOf(' ') + 1
  return { leading: title.slice(0, end), last: title.slice(end) }
})
</script>
<style scoped lang="scss">
.highlight {
  color: var(--color-primary-900);
}

.dark-mode .highlight {
  color: var(--color-accent-50);
}
</style>

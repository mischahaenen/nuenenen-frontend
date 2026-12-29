<template>
  <div>
    <ul>
      <li
        v-for="color of ['system', 'light', 'dark']"
        :key="color"
        :class="{
          preferred: known && color === $colorMode.preference,
          selected: known && color === $colorMode.value,
        }"
      >
        <component
          :is="
            color === 'system'
              ? IconSystem
              : color === 'light'
                ? IconLight
                : IconDark
          "
          @click="$colorMode.preference = color"
        />
      </li>
    </ul>
  </div>
</template>
<script setup>
const IconSystem = resolveComponent('IconSystem')
const IconDark = resolveComponent('IconDark')
const IconLight = resolveComponent('IconLight')

const colorMode = useColorMode()
const mounted = ref(false)
const known = computed(() => mounted.value && !colorMode.unknown)
onMounted(() => (mounted.value = true))
</script>
<style scoped>
ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

ul li {
  display: inline-block;
  padding: 5px;
}

.feather {
  position: relative;
  top: 0;
  cursor: pointer;
  padding: 7px;
  margin: 0;
  border-radius: 5px;
  color: light-dark(var(--color-primary-500), var(--color-accent-50));
}

.feather:hover {
  top: -3px;
}

.preferred .feather {
  border-color: light-dark(var(--color-primary-900), var(--color-accent-200));
}

.selected .feather {
  color: light-dark(var(--color-primary-900), var(--color-accent-200));
}
</style>

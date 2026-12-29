<template>
  <button
    v-if="images.length === 1"
    class="single-image"
    @click="openFullscreen"
  >
    <StrapiImage
      class="slide-image"
      :image="images[0]!"
      loading="eager"
      sizes="xs:100vw md:768px"
    />
  </button>

  <section
    v-else-if="images.length > 1"
    class="image-slider"
    aria-label="Bildergalerie"
    aria-roledescription="Karussell"
    @keydown.left.prevent="showWithKey(-1)"
    @keydown.right.prevent="showWithKey(1)"
  >
    <ul ref="track" class="track" @scroll.passive="syncAfterScroll">
      <li
        v-for="(image, index) in images"
        :key="image.id"
        class="slide"
        :inert="isHidden(index)"
        :aria-hidden="isHidden(index)"
      >
        <button class="slide-button" @click="openFullscreen">
          <StrapiImage
            class="slide-image"
            :image="image"
            :loading="index === 0 ? 'eager' : 'lazy'"
            sizes="xs:100vw md:768px"
          />
        </button>
      </li>
    </ul>

    <button
      class="nav-button nav-button--prev"
      aria-label="Vorheriges Bild"
      @click="show(current - 1)"
    >
      <svg v-bind="icon"><polyline points="15,18 9,12 15,6" /></svg>
    </button>
    <button
      class="nav-button nav-button--next"
      aria-label="Nächstes Bild"
      @click="show(current + 1)"
    >
      <svg v-bind="icon"><polyline points="9,18 15,12 9,6" /></svg>
    </button>

    <nav class="pagination" aria-label="Bilder-Navigation">
      <button
        v-for="(image, index) in images"
        :key="image.id"
        class="pagination-dot"
        :class="{ active: index === current }"
        :aria-label="`Zu Bild ${index + 1} von ${images.length} wechseln`"
        :aria-current="index === current ? 'true' : undefined"
        :tabindex="index === current ? undefined : -1"
        @click="show(index)"
      />
    </nav>

    <p class="sr-only" aria-live="polite">
      Bild {{ current + 1 }} von {{ images.length }}
    </p>
  </section>

  <dialog
    v-if="images.length"
    ref="dialog"
    class="fullscreen"
    aria-label="Vollbild-Bildergalerie"
    @click="closeOnBackdrop"
    @close="syncAfterFullscreen"
    @keydown.left="step(-1)"
    @keydown.right="step(1)"
  >
    <template v-if="isOpen">
      <button
        class="fullscreen-close"
        aria-label="Vollbildmodus schließen"
        @click="dialog?.close()"
      >
        <svg v-bind="icon" width="32" height="32">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      <StrapiImage
        class="fullscreen-image"
        :image="images[current]!"
        loading="eager"
        sizes="xs:100vw md:100vw xxl:100vw"
      />

      <template v-if="images.length > 1">
        <button
          class="fullscreen-nav-button fullscreen-nav-button--prev"
          aria-label="Vorheriges Bild"
          @click="step(-1)"
        >
          <svg v-bind="icon" width="32" height="32">
            <polyline points="15,18 9,12 15,6" />
          </svg>
        </button>
        <button
          class="fullscreen-nav-button fullscreen-nav-button--next"
          aria-label="Nächstes Bild"
          @click="step(1)"
        >
          <svg v-bind="icon" width="32" height="32">
            <polyline points="9,18 15,12 9,6" />
          </svg>
        </button>

        <nav
          class="fullscreen-pagination"
          aria-label="Bilder-Navigation im Vollbildmodus"
        >
          <button
            v-for="(image, index) in images"
            :key="image.id"
            class="fullscreen-pagination-dot"
            :class="{ active: index === current }"
            :aria-label="`Zu Bild ${index + 1} von ${images.length} wechseln`"
            :aria-current="index === current ? 'true' : undefined"
            :tabindex="index === current ? undefined : -1"
            @click="current = index"
          />
        </nav>
      </template>

      <div class="fullscreen-info" aria-live="polite">
        <span class="fullscreen-counter">
          {{ current + 1 }} / {{ images.length }}
        </span>
        <span
          v-if="images[current]?.alternativeText"
          class="fullscreen-description"
        >
          {{ images[current]?.alternativeText }}
        </span>
      </div>
    </template>
  </dialog>
</template>

<script setup lang="ts">
const props = defineProps<{
  images: Image[] | null
}>()

const icon = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stroke-width': 2,
  'aria-hidden': true,
}

const images = computed(() => props.images ?? [])
const track = useTemplateRef('track')
const dialog = useTemplateRef('dialog')
const current = ref(0)
const isOpen = ref(false)
const isMounted = ref(false)
let settling: ReturnType<typeof setTimeout> | undefined

onMounted(() => (isMounted.value = true))
onBeforeUnmount(() => clearTimeout(settling))

const isHidden = (index: number) =>
  isMounted.value && index !== current.value ? true : undefined

const wrap = (index: number) =>
  (index + images.value.length) % images.value.length

const step = (offset: number) => (current.value = wrap(current.value + offset))

const show = (index: number, behavior?: ScrollBehavior) => {
  current.value = wrap(index)
  track.value?.scrollTo({
    left: current.value * track.value.clientWidth,
    behavior,
  })
}

const focusCurrentSlide = () =>
  track.value?.querySelectorAll('button')[current.value]?.focus()

const showWithKey = async (offset: number) => {
  const slideHadFocus = track.value?.contains(document.activeElement)
  show(current.value + offset)
  await nextTick()
  if (slideHadFocus) focusCurrentSlide()
}

const syncAfterScroll = () => {
  clearTimeout(settling)
  settling = setTimeout(() => {
    if (track.value)
      current.value = Math.round(
        track.value.scrollLeft / track.value.clientWidth,
      )
  }, 100)
}

const openFullscreen = async () => {
  isOpen.value = true
  await nextTick()
  dialog.value?.showModal()
}

const closeOnBackdrop = (event: MouseEvent) => {
  if (event.target === dialog.value) dialog.value?.close()
}

const syncAfterFullscreen = () => {
  isOpen.value = false
  if (!track.value) return
  show(current.value, 'instant')
  focusCurrentSlide()
}
</script>

<style scoped>
.image-slider {
  position: relative;
  width: 100%;
  height: 75vh;
  overflow: hidden;

  &:hover,
  &:focus-within {
    .nav-button {
      opacity: 1;
    }
  }
}

.track {
  display: flex;
  max-width: none;
  height: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;

  &::-webkit-scrollbar {
    display: none;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .track {
    scroll-behavior: smooth;
  }
}

.slide {
  flex: 0 0 100%;
  scroll-snap-align: start;
}

.slide-button,
.single-image {
  display: block;
  width: 100%;
  height: 100%;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
  border-radius: var(--border-radius);
}

.single-image {
  height: 75vh;
}

.slide-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: var(--border-radius);
}

.nav-button,
.fullscreen-nav-button,
.fullscreen-close {
  position: absolute;
  border: none;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease-in-out;
}

.nav-button,
.fullscreen-nav-button {
  top: 50%;
  transform: translateY(-50%);
}

.pagination,
.fullscreen-pagination {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  padding: var(--space-small);
  border-radius: var(--border-radius);
}

.nav-button {
  width: 3rem;
  height: 3rem;
  opacity: 0;

  &:hover {
    transform: translateY(-50%) scale(1.1);
  }

  &:focus {
    outline-offset: 2px;
  }

  &:active {
    transform: translateY(-50%) scale(0.95);
  }
}

.nav-button--prev {
  left: var(--space-small);
}

.nav-button--next {
  right: var(--space-small);
}

.pagination {
  bottom: var(--space-small);
  gap: 0.5rem;
}

.pagination-dot {
  width: 2rem;
  height: 0.75rem;
  border: none;
  border-radius: var(--border-radius);
  cursor: pointer;
  padding: 0;
  transition: all 0.2s ease-in-out;

  &:hover {
    transform: scale(1.1);
  }

  &:focus {
    outline-offset: 2px;
    transform: scale(1.1);
  }

  &:active {
    transform: scale(0.95);
  }
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
}

.light-mode {
  .nav-button {
    background-color: var(--color-white);
    color: var(--color-primary-900);

    &:hover {
      background-color: var(--color-primary-50);
      color: var(--color-primary-800);
    }

    &:focus {
      outline-color: var(--color-primary-500);
    }
  }

  .pagination {
    background-color: var(--color-white);
  }

  .pagination-dot {
    background-color: var(--color-primary-50);

    &:hover {
      background-color: var(--color-primary-100);
    }

    &:focus {
      outline-color: var(--color-primary-500);
    }

    &.active {
      background-color: var(--color-primary-900);
    }
  }
}

.dark-mode {
  .nav-button {
    background-color: var(--color-accent-900);
    color: var(--color-white);

    &:hover {
      background-color: var(--color-accent-700);
    }

    &:focus {
      outline-color: var(--color-accent-50);
    }
  }

  .pagination {
    background-color: var(--color-primary-800);
  }

  .pagination-dot {
    background-color: var(--color-accent-100);

    &:hover {
      background-color: var(--color-accent-500);
    }

    &:focus {
      outline-color: var(--color-accent-50);
    }

    &.active {
      background-color: var(--color-accent-700);
    }
  }
}

@media (max-width: 768px) {
  .nav-button {
    opacity: 1;
    width: 2.5rem;
    height: 2.5rem;
  }

  .nav-button--prev {
    left: 0.5rem;
  }

  .nav-button--next {
    right: 0.5rem;
  }

  .pagination {
    bottom: 0.75rem;
    padding: 0.75rem;
  }

  .pagination-dot {
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 50%;
  }
}

@media (max-width: 480px) {
  .image-slider,
  .single-image {
    height: 50vh;
  }

  .nav-button {
    width: 2rem;
    height: 2rem;

    svg {
      width: 16px;
      height: 16px;
    }
  }

  .pagination {
    padding: 0.5rem;
    gap: 0.25rem;
  }

  .pagination-dot {
    width: 0.5rem;
    height: 0.5rem;
  }
}

:global(body:has(.fullscreen[open])) {
  overflow: hidden;
}

.fullscreen {
  width: 100vw;
  height: 100vh;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: var(--space-medium);
  border: none;
  background-color: rgba(0, 0, 0, 0.95);
  backdrop-filter: blur(4px);
  overflow: hidden;

  &[open] {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &::backdrop {
    background: none;
  }
}

.fullscreen-close {
  top: var(--space-small);
  right: var(--space-small);
  width: 3rem;
  height: 3rem;
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--color-white);
  backdrop-filter: blur(4px);

  &:hover {
    background-color: rgba(255, 255, 255, 0.2);
    transform: scale(1.1);
  }

  &:focus-visible {
    outline: 3px solid var(--color-accent-50);
    outline-offset: 2px;
  }

  &:active {
    transform: scale(0.95);
  }
}

.fullscreen-image {
  max-width: calc(100vw - var(--space-large));
  max-height: calc(100vh - var(--space-large));
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: var(--border-radius);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.fullscreen-nav-button {
  width: 3.5rem;
  height: 3.5rem;
  background-color: var(--color-primary-800);
  color: var(--color-white);
  backdrop-filter: blur(4px);
  opacity: 0.8;

  &:hover {
    background-color: var(--color-primary-700);
    opacity: 1;
    transform: translateY(-50%) scale(1.1);
  }

  &:focus {
    outline: 3px solid var(--color-accent-50);
    outline-offset: 2px;
    opacity: 1;
  }

  &:active {
    transform: translateY(-50%) scale(0.95);
  }
}

.fullscreen-nav-button--prev {
  left: var(--space-medium);
}

.fullscreen-nav-button--next {
  right: var(--space-medium);
}

.fullscreen-pagination {
  bottom: var(--space-medium);
  gap: 0.75rem;
  background-color: var(--color-primary-800);
  backdrop-filter: blur(4px);
  opacity: 0.9;
}

.fullscreen-pagination-dot {
  width: 0.75rem;
  height: 0.75rem;
  border: none;
  border-radius: 50%;
  background-color: var(--color-primary-200);
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  opacity: 0.6;

  &:hover {
    background-color: var(--color-primary-100);
    opacity: 1;
    transform: scale(1.2);
  }

  &:focus {
    outline: 2px solid var(--color-accent-50);
    outline-offset: 2px;
    opacity: 1;
    transform: scale(1.2);
  }

  &:active {
    transform: scale(0.9);
  }

  &.active {
    background-color: var(--color-accent-400);
    opacity: 1;
  }
}

.fullscreen-info {
  position: absolute;
  bottom: var(--space-medium);
  right: var(--space-medium);
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.5rem;
}

.fullscreen-counter,
.fullscreen-description {
  background-color: var(--color-primary-900);
  color: var(--color-white);
  padding: 0.5rem var(--space-small);
  border-radius: var(--border-radius);
  font-size: 0.875rem;
  backdrop-filter: blur(4px);
  opacity: 0.9;
}

.fullscreen-counter {
  font-weight: 600;
}

.fullscreen-description {
  max-width: 20rem;
  text-align: right;
}

@media (max-width: 768px) {
  .fullscreen-close {
    top: 0.75rem;
    right: 0.75rem;
    width: 2.5rem;
    height: 2.5rem;
  }

  .fullscreen-nav-button {
    width: 3rem;
    height: 3rem;
  }

  .fullscreen-nav-button--prev {
    left: var(--space-small);
  }

  .fullscreen-nav-button--next {
    right: var(--space-small);
  }

  .fullscreen-pagination {
    bottom: 1.5rem;
    padding: 0.75rem;
    gap: 0.5rem;
  }

  .fullscreen-pagination-dot {
    width: 0.625rem;
    height: 0.625rem;
  }

  .fullscreen-info {
    bottom: 1.5rem;
    right: var(--space-small);
  }

  .fullscreen-image {
    max-width: calc(100vw - 3rem);
    max-height: calc(100vh - 8rem);
  }
}

@media (max-width: 480px) {
  .fullscreen-close {
    top: 0.5rem;
    right: 0.5rem;
    width: 2rem;
    height: 2rem;
  }

  .fullscreen-nav-button {
    width: 2.5rem;
    height: 2.5rem;
  }

  .fullscreen-nav-button--prev {
    left: 0.5rem;
  }

  .fullscreen-nav-button--next {
    right: 0.5rem;
  }

  .fullscreen-pagination {
    bottom: var(--space-small);
    padding: 0.5rem;
    gap: 0.375rem;
  }

  .fullscreen-pagination-dot {
    width: 0.5rem;
    height: 0.5rem;
  }

  .fullscreen-info {
    bottom: var(--space-small);
    right: 0.5rem;
    max-width: calc(100vw - 1rem);
  }

  .fullscreen-counter,
  .fullscreen-description {
    font-size: 0.75rem;
    padding: 0.375rem 0.75rem;
  }

  .fullscreen-description {
    max-width: 15rem;
  }

  .fullscreen-image {
    max-width: calc(100vw - var(--space-medium));
    max-height: calc(100vh - 10rem);
  }
}
</style>

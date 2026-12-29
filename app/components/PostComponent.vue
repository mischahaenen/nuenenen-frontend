<template>
  <NuxtLink
    v-if="post"
    :to="`/blog/${post.slug}`"
    class="post-link"
    :aria-label="`Artikel lesen: ${post.title}`"
  >
    <article :class="cardClasses">
      <div class="card-image-wrapper">
        <StrapiImage
          v-if="coverImage"
          class="card-image"
          :image="coverImage"
          :alt="
            coverImage.alternativeText ||
            coverImage.name ||
            `Bild für ${post.title}`
          "
          :sizes="imageSizes"
          :loading="isFirst ? 'eager' : 'lazy'"
          :fetchpriority="isFirst ? 'high' : 'auto'"
        />
        <div v-else class="card-image-placeholder">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M8.5,13.5L11,16.5L14.5,12L19,18H5M21,19V5C21,3.89 20.1,3 19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19Z"
            />
          </svg>
        </div>
      </div>

      <div class="card-content">
        <header class="card-header">
          <div class="card-meta">
            <time :datetime="formattedDateISO" class="card-date">
              {{ formattedDate }}
            </time>
            <span class="meta-separator">|</span>
            <ReadingTime
              :time="readingTime"
              :unit="timeUnit"
              class="reading-time"
            />
          </div>

          <h2 class="card-title">{{ post.title }}</h2>
        </header>

        <div class="card-description">
          <RichTextComponent
            :content="post.description"
            :is-preview="true"
            :preview-lines="isFirst ? 4 : 3"
          />
        </div>

        <footer v-if="post.step" class="card-footer">
          <span class="card-tag">#{{ post.step.Name }}</span>
        </footer>
      </div>
    </article>
  </NuxtLink>
</template>

<script lang="ts" setup>
const props = defineProps<{
  post: Post | undefined
  isFirst: boolean
}>()

const { post, isFirst } = toRefs(props)

const formattedDate = computed(() => {
  if (!post.value?.createdAt) return ''

  return new Intl.DateTimeFormat('de-DE', {
    timeZone: 'Europe/Zurich',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(post.value.createdAt))
})

const formattedDateISO = computed(() => {
  if (!post.value?.createdAt) return ''
  return new Date(post.value.createdAt).toISOString()
})

const coverImage = computed(() => {
  const images = post.value?.images ?? []
  const still = images.find((image) => image.ext !== '.gif')
  if (still || !images[0]) return still
  const { large, medium, small, thumbnail } = images[0].formats ?? {}
  const format = large ?? medium ?? small ?? thumbnail
  return format ? { ...images[0], ...format } : images[0]
})

const { calculateBlocksReadingTime } = useReadingTime()

const readingTime = computed(() => {
  if (!post.value?.description) return 1
  return calculateBlocksReadingTime(post.value.description)
})

const timeUnit = computed(() =>
  readingTime.value === 1 ? 'Minute' : 'Minuten',
)

const cardClasses = computed(() => ({
  card: true,
  'card--featured': isFirst.value,
  'card--preview': !isFirst.value,
}))

const imageSizes = computed(() =>
  isFirst.value
    ? '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px'
    : '(max-width: 768px) 100vw, 350px',
)
</script>

<style scoped>
.post-link {
  display: block;
  text-decoration: none;
  color: inherit;
  height: 100%;

  &:focus-visible {
    outline: 2px solid var(--color-primary-500);
    outline-offset: 2px;
    border-radius: var(--border-radius);
  }
}

.card {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: light-dark(var(--color-white), var(--color-primary-800));
  border-radius: var(--border-radius);
  overflow: hidden;
  box-shadow:
    0 4px 6px -1px light-dark(rgba(0, 0, 0, 0.1), rgba(0, 0, 0, 0.4)),
    0 2px 4px -1px light-dark(rgba(0, 0, 0, 0.06), rgba(0, 0, 0, 0.3));
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

  &:hover {
    transform: translateY(-4px);
    box-shadow:
      0 20px 25px -5px light-dark(rgba(0, 0, 0, 0.1), rgba(0, 0, 0, 0.6)),
      0 10px 10px -5px light-dark(rgba(0, 0, 0, 0.04), rgba(0, 0, 0, 0.4));

    .card-image {
      transform: scale(1.03);
    }
  }
}

@media (min-width: 769px) {
  .card--featured {
    flex-direction: row;
  }

  .card--featured .card-image-wrapper {
    flex: 1;
    max-width: 50%;
  }

  .card--featured .card-content {
    flex: 1;
    padding: var(--space-large);
  }
}

.card-image-wrapper {
  position: relative;
  overflow: hidden;
  background: light-dark(var(--color-grey), var(--color-primary-600));

  .card--featured & {
    aspect-ratio: 16/10;
  }

  .card--preview & {
    aspect-ratio: 16/9;
  }
}

.card-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.card-image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: light-dark(var(--color-grey-dark), var(--color-primary-200));
  background: light-dark(var(--color-grey), var(--color-primary-600));
}

.card-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: var(--space-medium);
  gap: var(--space-small);
}

.card-header {
  .card--featured & {
    margin-bottom: var(--space-small);
  }
}

.card-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: light-dark(var(--color-primary-600), var(--color-primary-200));
  margin-bottom: 0.5rem;
}

.meta-separator {
  opacity: 0.7;
  color: light-dark(var(--color-primary-400), var(--color-primary-300));
}

.card-title {
  font-size: clamp(1.125rem, 3vw, 1.5rem);
  font-weight: 600;
  line-height: 1.3;
  margin: 0;
  color: light-dark(var(--color-accent-900), var(--color-white));
  font-family: var(--font-heading);

  .card--featured & {
    font-size: clamp(1.25rem, 4vw, 2rem);
  }
}

.card-description {
  flex: 1;
  color: light-dark(var(--color-primary-800), var(--color-white));
  line-height: 1.5;
}

.card-description :deep(p) {
  margin-bottom: 0.5rem;
  color: light-dark(var(--color-primary-800), var(--color-white));
}

.card-description :deep(p:last-child) {
  margin-bottom: 0;
}

.card-footer {
  margin-top: auto;
  padding-top: var(--space-small);
}

.card-tag {
  display: inline-block;
  padding: 0.5rem var(--space-small);
  background: light-dark(var(--color-primary-100), var(--color-accent-800));
  color: light-dark(var(--color-primary-700), var(--color-accent-100));
  border-radius: calc(var(--border-radius) / 2);
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.2s ease;

  &:hover {
    background: light-dark(var(--color-primary-200), var(--color-accent-700));
    color: light-dark(var(--color-primary-700), var(--color-white));
    transform: translateY(-1px);
  }
}

@media screen and (max-width: 768px) {
  .card-content {
    padding: var(--space-medium);
  }

  .card-title {
    font-size: clamp(1rem, 4vw, 1.25rem);
  }

  .card--featured .card-title {
    font-size: clamp(1.125rem, 5vw, 1.5rem);
  }
}

@media screen and (max-width: 480px) {
  .card-content {
    padding: var(--space-small);
    gap: 0.75rem;
  }

  .card-meta {
    font-size: 0.8rem;
    gap: 0.25rem;
  }
}
</style>

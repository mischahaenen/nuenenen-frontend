<template>
  <section
    id="Blog"
    :class="[
      'pt-medium pb-medium',
      {
        'full-width content-grid bg-accent-50 dark:bg-primary-700':
          props.index % 2 === 1,
      },
    ]"
  >
    <TitleComponent
      :title="props.zone.Title"
      :index="props.index"
    ></TitleComponent>
    <RichTextComponent
      v-if="props.zone.Description"
      :content="props.zone.Description"
    />
    <div class="blog-filter">
      <button
        class="btn btn-primary"
        :aria-pressed="activeButton === 'all'"
        aria-label="Alle Posts anzeigen"
        @click="activeButton = 'all'"
      >
        Alle
      </button>
      <button
        v-for="(step, jndex) of steps"
        :key="jndex"
        class="btn btn-primary"
        :aria-pressed="activeButton === step.Name"
        :aria-label="`Posts für die ${step.Name} anzeigen`"
        @click="activeButton = step.Name"
      >
        {{ step.Name }}
      </button>
    </div>
    <div v-if="posts.length" class="post-grid wrapper">
      <PostComponent
        v-if="posts.at(0)?.slug"
        :key="posts.at(0)?.id"
        :post="posts.at(0)"
        :is-first="true"
        class="post-grid-item fade-in-on-scroll"
      />
      <div class="grid left">
        <PostComponent
          v-for="post in posts.filter(
            (p, i) => i % 2 !== 0 && i !== 0 && !!p.slug,
          )"
          :key="post.id"
          :post="post"
          :is-first="false"
          class="post-grid-item fade-in-on-scroll"
        />
      </div>
      <div class="grid right">
        <PostComponent
          v-for="post in posts.filter(
            (p, i) => i % 2 === 0 && i !== 0 && !!p.slug,
          )"
          :key="post.id"
          :post="post"
          :is-first="false"
          class="post-grid-item fade-in-on-scroll"
        />
      </div>
    </div>
    <div v-else class="fallback">
      <p>Hier wurde noch nichts veröffentlicht.</p>
      <img
        src="/svg/not_found.svg"
        alt="Illustration of an alien indicating that nothing has been found"
      />
    </div>
  </section>
</template>

<script lang="ts" setup>
import type { Post } from '~/types/post'
import type { BlogZone } from '~/types/pageZone'
import type { Step } from '~/types/step'
import { MAIN_STEPS, orderSteps, stepListQuery } from '~/utils/steps'

const props = defineProps<{
  zone: BlogZone
  index: number
}>()

const allPosts = await useStrapi<Post[]>('blogs', {
  populate: '*',
  sort: 'createdAt:desc',
  'pagination[pageSize]': 100,
})
const allSteps = await useStrapi<Step[]>('steps', stepListQuery)

const activeButton = ref<string>('all')

const posts = computed(() =>
  (allPosts.value ?? []).filter(
    (post) =>
      !!post.slug &&
      (activeButton.value === 'all' || post.step?.Name === activeButton.value),
  ),
)

const steps = computed(() => orderSteps(allSteps.value ?? [], MAIN_STEPS))
</script>
<style scoped lang="scss">
.post-grid.wrapper {
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-gap: var(--space-medium);
}

.grid.left,
.grid.right {
  display: grid;
  grid-gap: var(--space-medium);
  grid-auto-rows: min-content;
}

.grid.left {
  grid-column: 1 / span 1;
}

.grid.right {
  grid-column: span 1 / -1;
}

.post-grid-item:nth-child(1) {
  grid-column: 1 / -1;
}

.blog-filter {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-small);
  margin: var(--space-medium) 0;
  justify-content: flex-start;

  .btn[aria-pressed='true'] {
    background-color: var(--color-accent-400);
    color: var(--color-white);
    outline-offset: 2px;
  }
}

.dark-mode .blog-filter .btn[aria-pressed='true'] {
  background-color: var(--color-accent-50);
  color: var(--color-accent-900);
}

.fallback {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-medium);
  margin: var(--space-large) 0;
  img {
    width: 400px;
  }
}

@media screen and (max-width: 768px) {
  .post-grid.wrapper {
    grid-template-columns: 1fr;
  }

  .blog-filter {
    gap: var(--space-small);
  }
}
</style>

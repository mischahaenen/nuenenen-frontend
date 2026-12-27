<template>
  <main id="main" class="content-grid container">
    <SliderComponent :images="post.images"></SliderComponent>
    <NuxtLink to="/" class="back-link">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M15 19l-7-7 7-7"
        />
      </svg>
      Zurück
    </NuxtLink>
    <article>
      <h1>{{ post.title }}</h1>
      <RichTextComponent :content="post.description" />
    </article>
  </main>
</template>

<script lang="ts" setup>
import { useBlogApi } from '~/composables/api/modules/blog'
import { getExcerpt } from '~/utils/excerpt'

const route = useRoute()
const { getBlogPost } = useBlogApi()

const { data: posts, error } = await useAsyncData(
  `post-${route.params.slug}`,
  () => getBlogPost(route.params.slug as string),
  {
    transform: (data) => {
      if (!data) return []
      return data.data ?? []
    },
  },
)

if (error.value) {
  throw createError({
    statusCode: 503,
    statusMessage: 'CMS unavailable',
    fatal: true,
  })
}

const post = posts.value?.[0]
if (!post) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true,
  })
}

const description = getExcerpt(post.description)

useSeoMeta({
  title: post.title,
  ogTitle: post.title,
  description,
  ogDescription: description,
  ogImage: post.images?.[0]?.url,
})
</script>

<style scoped lang="scss">
.container {
  margin: 6rem auto var(--space-large) auto;

  h3 {
    margin: var(--space-medium) 0 0 0;
    font-weight: 300;
  }
}
.back-link {
  display: flex;
  align-items: center;
  text-decoration: none;
  font-size: 18px;
  margin-bottom: 20px;
  margin-top: 2rem;
}

.back-link svg {
  width: 20px;
  height: 20px;
  margin-right: 8px;
}
</style>

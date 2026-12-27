<template>
  <section
    :class="[
      'pt-medium pb-medium full-width content-grid',
      {
        ' bg-accent-50 dark:bg-primary-700': index % 2 === 1,
      },
    ]"
  >
    <TitleComponent :title="zone.Title" :index="index"></TitleComponent>
    <div v-if="sortedLeaders" class="member-section">
      <button
        v-for="leader of sortedLeaders"
        :key="leader.Name"
        class="user-card"
        :aria-label="leader.Name + ', ' + leader.Position"
      >
        <NuxtImg
          v-if="leader.Image"
          class="image"
          format="webp"
          loading="lazy"
          provider="strapi"
          :src="leader.Image.hash + leader.Image.ext"
          :alt="leader.Image.alternativeText || leader.Image.name"
          sizes="100vw sm:50vw md:400px"
          :modifiers="{ breakpoint: 'small' }"
        />
        <article class="user-card__content">
          <h3>{{ leader.Name }}</h3>
          <p>{{ leader.Position }}</p>
          <a :href="'mailto:' + leader.Email">{{ leader.Email }}</a>
        </article>
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { Group } from '~/types/pageZone'
import { useLeaderApi } from '~/composables/api/modules/leader'
import type { Leader } from '~/types/leader'

const { getLeaders } = useLeaderApi()
const props = defineProps<{
  zone: Group
  index: number
}>()

const { data: allLeaders } = await useAsyncData('all-leaders', () =>
  getLeaders(),
)

const sortedLeaders = computed(() => {
  if (!allLeaders.value?.data || !props.zone.leaders) {
    return []
  }
  const zoneLeaderIds = props.zone.leaders.map((leader: Leader) => leader.id)
  const filteredLeaders = allLeaders.value.data.filter((leader: Leader) =>
    zoneLeaderIds.includes(leader.id),
  )

  return filteredLeaders.sort((a, b) => {
    const indexA = zoneLeaderIds.indexOf(a.id)
    const indexB = zoneLeaderIds.indexOf(b.id)
    return indexA - indexB
  })
})
</script>

<style scoped lang="scss">
.member-section {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-small);
  justify-content: center;
}
.user-card {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 15rem;
  aspect-ratio: 1 / 1;
  border-radius: 50%;
  cursor: pointer;
  border: none;
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease;

  .image,
  .user-card__content {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    font-family: var(--font-family);
    height: 100%;
    width: 100%;
    border-radius: 50%;
    font-size: 1rem;
    transition: all 1s ease;
  }

  .image {
    object-fit: cover;
  }

  .user-card__content {
    display: none;
  }

  &:hover .user-card__content,
  &:active .user-card__content,
  &:focus .user-card__content {
    display: block;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: var(--space-medium);
    background-color: color-mix(
      in srgb,
      var(--color-accent-50) 80%,
      transparent
    );
    color: var(--color-primary-900);
  }

  &:focus {
    outline: 0.2rem solid var(--color-primary-700);
  }
}

.user-card__content p {
  margin-top: 0;
}

.dark-mode {
  .user-card {
    &:hover .user-card__content,
    &:active .user-card__content,
    &:focus .user-card__content {
      background-color: color-mix(
        in srgb,
        var(--color-accent-900) 80%,
        transparent
      );
    }

    &:focus {
      outline: 0.2rem solid var(--color-primary-100);
    }
  }
}

.user-card:hover,
.user-card:focus-visible {
  transform: scale(1.05);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

@include breakpoint-md {
  .user-card {
    max-width: 12rem;
  }
}

@include breakpoint-sm {
  .user-card {
    max-width: 9rem;
  }
}
</style>

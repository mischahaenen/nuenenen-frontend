<template>
  <main class="content-grid">
    <template v-if="isStepRoute && stepEntry">
      <BaseBanner
        id="main"
        :title="stepEntry.Name"
        :description="stepEntry.Description"
      />
      <component
        :is="getZoneComponent(zone.__component)"
        v-for="(zone, index) in stepEntry.pageZone"
        :key="`${zone.__component}-${index}`"
        v-bind="getProps(zone, index, stepAnchors)"
      />
    </template>

    <template v-else-if="!isStepRoute && pageEntry">
      <BaseBanner
        id="main"
        :title="pageEntry.title"
        :description="pageEntry.description"
        :action-button-name="pageEntry.ActionButtonName"
        :action-button-link="pageEntry.ActionButtonLink"
      />
      <component
        :is="getZoneComponent(zone.__component)"
        v-for="(zone, index) in pageEntry.pageZone"
        :key="`${zone.__component}-${index}`"
        v-bind="getProps(zone, index, pageAnchors)"
      />
    </template>
  </main>
</template>

<script setup lang="ts">
import { getSectionAnchors } from '~/utils/sectionAnchors'
import {
  PageZoneImageComponent,
  PageZoneSectionComponent,
  PageZoneBlogComponent,
  PageZoneStepsComponent,
  PageZonePfadiheimComponent,
  PageZoneContactComponent,
  PageZoneDocumentComponent,
  PageZoneTeamComponent,
  PageZoneKastenzettelComponent,
  PageZoneQPComponent,
} from '#components'
import type { Page } from '~/types/page'
import type { PageZone, PageZoneItem } from '~/types/pageZone'
import type { Step } from '~/types/step'

const route = useRoute()

const fullSlug = computed(() => {
  if (route.params.slug) {
    return Array.isArray(route.params.slug)
      ? route.params.slug.join('/')
      : route.params.slug
  }
  return 'home'
})

const segments = computed(() => [route.params.slug].flat())

const isStepRoute = computed(
  () => segments.value[0] === 'abteilung' && segments.value.length === 2,
)

const stepSlug = computed(() => (isStepRoute.value && segments.value[1]) || '')

const zoneQuery = { 'populate[pageZone][populate]': '*' }

const steps = isStepRoute.value
  ? await useStrapi<(Step & { pageZone: PageZone })[]>('steps', {
      ...zoneQuery,
      'filters[Slug][$eq]': stepSlug.value,
    })
  : undefined

const pages = isStepRoute.value
  ? undefined
  : await useStrapi<Page[]>('pages', {
      ...zoneQuery,
      'filters[url][$eq]': fullSlug.value,
    })

const stepEntry = computed(() => steps?.value?.[0])
const pageEntry = computed(() => pages?.value?.[0])

if (!(isStepRoute.value ? stepEntry.value : pageEntry.value)) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true,
  })
}

const componentMap = {
  'pages.image': PageZoneImageComponent,
  'pages.section': PageZoneSectionComponent,
  'pages.blog': PageZoneBlogComponent,
  'pages.steps': PageZoneStepsComponent,
  'pages.pfadiheim': PageZonePfadiheimComponent,
  'pages.contact': PageZoneContactComponent,
  'pages.document': PageZoneDocumentComponent,
  'pages.group': PageZoneTeamComponent,
  'pages.kastenzeddel': PageZoneKastenzettelComponent,
  'pages.quartalsprogramm': PageZoneQPComponent,
} as const

const getZoneComponent = (componentType: string) => {
  return componentMap[componentType as keyof typeof componentMap]
}

const title = computed(() => {
  if (isStepRoute.value) return stepEntry.value?.Name
  const pageSlug = pageEntry.value?.slug ?? ''
  return pageSlug.charAt(0).toUpperCase() + pageSlug.slice(1)
})

const description = computed(() =>
  isStepRoute.value ? undefined : pageEntry.value?.description || undefined,
)

const pageAnchors = computed(() => getSectionAnchors(pageEntry.value?.pageZone))
const stepAnchors = computed(() => getSectionAnchors(stepEntry.value?.pageZone))

const getProps = (
  zone: PageZoneItem,
  index: number,
  anchors: (string | null)[],
) => {
  return {
    zone: zone as never,
    index: index + 1,
    ...(anchors[index] ? { id: anchors[index] } : {}),
  }
}

useSeoMeta({
  title,
  ogTitle: title,
  description,
  ogDescription: description,
})
</script>

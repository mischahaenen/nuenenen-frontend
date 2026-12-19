<template>
  <main class="content-grid">
    <template v-if="isStepRoute && stepEntry">
      <BaseBanner
        id="main"
        :title="stepEntry.Name"
        :description="stepEntry.Description"
        :image="stepEntry.logo"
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
import { usePagesApi } from '~/composables/api/modules/pages'
import { useStepsApi } from '~/composables/api/modules/steps'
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
import type { PageZoneItem } from '~/types/pageZone'

const { getPage } = usePagesApi()
const { getStep } = useStepsApi()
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
  () => segments.value[0] === 'abteilung' && segments.value.length === 2
)

const stepSlug = computed(() => (isStepRoute.value && segments.value[1]) || '')

const { data: page, error: pageError } = await useAsyncData(
  `page-${fullSlug.value}`,
  async () => (isStepRoute.value ? null : await getPage(fullSlug.value)),
  { server: !isStepRoute.value }
)

const { data: step, error: stepError } = await useAsyncData(
  `step-${stepSlug.value}`,
  async () => (isStepRoute.value ? await getStep(stepSlug.value) : null),
  { server: isStepRoute.value }
)

if (pageError.value || stepError.value) {
  throw createError({
    statusCode: 503,
    statusMessage: 'CMS unavailable',
    fatal: true,
  })
}

const stepEntry = computed(() => step.value?.data[0])
const pageEntry = computed(() => page.value?.data[0])

if (!(isStepRoute.value ? stepEntry.value : pageEntry.value)) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true,
  })
}

watch(fullSlug, async () => {
  if (isStepRoute.value) {
    await refreshNuxtData(`step-${stepSlug.value}`)
  } else {
    await refreshNuxtData(`page-${fullSlug.value}`)
  }
})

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
  if (isStepRoute.value && stepEntry.value) {
    return `Pfadi Nünenen - ${stepEntry.value.Name}`
  }
  const pageSlug = pageEntry.value?.slug
  if (!isStepRoute.value && pageSlug) {
    return `Pfadi Nünenen - ${
      pageSlug.charAt(0).toUpperCase() + pageSlug.slice(1)
    }`
  }
  return 'Pfadi Nünenen'
})

const pageAnchors = computed(() => getSectionAnchors(pageEntry.value?.pageZone))
const stepAnchors = computed(() => getSectionAnchors(stepEntry.value?.pageZone))

const getProps = (
  zone: PageZoneItem,
  index: number,
  anchors: (string | null)[]
) => {
  return {
    zone: zone as any,
    index: index + 1,
    ...(anchors[index] ? { id: anchors[index] } : {}),
  }
}

useHead(() => ({
  title: title.value,
  'Content-Security-Policy': 'upgrade-insecure-requests',
}))
</script>

<template>
  <main class="content-grid">
    <BaseBanner
      id="main"
      :title="content.title"
      :description="content.description"
      :action-button-name="content.actionButtonName"
      :action-button-link="content.actionButtonLink"
    />
    <template
      v-for="(zone, index) in content.zones"
      :key="`${zone.__component}-${index}`"
    >
      <section
        v-if="!isEmptyDocument(zone)"
        :id="anchors[index] ?? undefined"
        class="full-width content-grid pt-medium pb-medium"
        :class="{ 'bg-accent-50 dark:bg-primary-700': index % 2 === 0 }"
      >
        <component
          :is="zoneComponents[zone.__component]"
          :zone
          :index="index + 1"
        />
      </section>
    </template>
  </main>
</template>

<script setup lang="ts">
import type { Component } from 'vue'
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

type PageContent = {
  title: string
  description: string
  actionButtonName?: string | null
  actionButtonLink?: string | null
  metaTitle: string
  metaDescription?: string
  zones: PageZone
}

const route = useRoute()

const segments = [route.params.slug ?? []].flat()
const fullSlug = segments.join('/') || 'home'
const stepSlug =
  segments[0] === 'abteilung' && segments.length === 2 ? segments[1] : undefined

const populateAll = ['[populate]', '*'] as const

const zonePopulate: Record<
  PageZoneItem['__component'],
  readonly [path: string, value: string]
> = {
  'pages.image': populateAll,
  'pages.section': populateAll,
  'pages.blog': populateAll,
  'pages.steps': ['[populate][steps][populate]', 'logo'],
  'pages.pfadiheim': populateAll,
  'pages.contact': populateAll,
  'pages.document': populateAll,
  'pages.group': ['[populate][leaders][populate]', 'Image'],
  'pages.kastenzeddel': populateAll,
  'pages.quartalsprogramm': populateAll,
}

const zoneQuery = Object.fromEntries(
  Object.entries(zonePopulate).map(([component, [path, value]]) => [
    `populate[pageZone][on][${component}]${path}`,
    value,
  ]),
)

const result = await (stepSlug !== undefined
  ? useStrapi<(Step & { pageZone: PageZone })[], PageContent | null>(
      'steps',
      { ...zoneQuery, 'filters[Slug][$eq]': stepSlug },
      ([step]) =>
        step
          ? {
              title: step.Name,
              description: step.Description,
              metaTitle: step.Name,
              zones: step.pageZone,
            }
          : null,
    )
  : useStrapi<Page[], PageContent | null>(
      'pages',
      { ...zoneQuery, 'filters[url][$eq]': fullSlug },
      ([page]) =>
        page
          ? {
              title: page.title,
              description: page.description,
              actionButtonName: page.ActionButtonName,
              actionButtonLink: page.ActionButtonLink,
              metaTitle: page.slug.charAt(0).toUpperCase() + page.slug.slice(1),
              metaDescription: page.description || undefined,
              zones: page.pageZone,
            }
          : null,
    ))

if (!result.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true,
  })
}

const content = result.value
const anchors = getSectionAnchors(content.zones)

const isEmptyDocument = (zone: PageZoneItem) =>
  zone.__component === 'pages.document' && !zone.files

const zoneComponents: Record<PageZoneItem['__component'], Component> = {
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
}

useSeoMeta({
  title: content.metaTitle,
  ogTitle: content.metaTitle,
  description: content.metaDescription,
  ogDescription: content.metaDescription,
})
</script>

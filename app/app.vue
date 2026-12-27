<template>
  <NuxtLayout>
    <NuxtPage></NuxtPage>
  </NuxtLayout>
</template>

<script lang="ts" setup>
const { url: siteUrl } = useSiteConfig()
const route = useRoute()

useHead({
  meta: [
    {
      name: 'keywords',
      content:
        'Pfadi, Nünenen, Nuenenen, Pink, Pfadfinder, Abenteuer, Gemeinschaft, Veranstaltungen',
    },
  ],
})
useSeoMeta({
  description:
    'Willkommen auf der Webseite der Pfadi Nünenen. Hier findest du alle Informationen über unsere Pfadfindergruppe, kommende Veranstaltungen, Mitgliedschaft und mehr.',
  ogDescription:
    'Willkommen auf der Webseite der Pfadi Nünenen. Hier findest du alle Informationen über unsere Pfadfindergruppe, kommende Veranstaltungen, Mitgliedschaft und mehr.',
  ogImage: `${siteUrl}/img/nuenenen_logo.webp`,
  author: 'Mischa Haenen',
  robots: 'index, follow',
  ogUrl: () => `${siteUrl}${route.path}`,
  ogType: 'website',
  ogLocale: 'de_DE',
  ogSiteName: 'Pfadi Nünenen',
})
</script>

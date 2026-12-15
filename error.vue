<template>
  <NuxtLayout :name="isNotFound ? 'default' : false">
    <main class="content-grid">
      <BaseBanner
        id="main"
        :title="title"
        :description="description"
        action-button-name="Zur Startseite"
        action-button-link="/home"
      />
    </main>
  </NuxtLayout>
</template>

<script lang="ts" setup>
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const isNotFound = props.error.statusCode === 404
const title = isNotFound ? 'Seite nicht gefunden' : 'Etwas ist schiefgelaufen'
const description = isNotFound
  ? 'Diese Seite gibt es nicht oder nicht mehr.'
  : 'Bitte versuche es später noch einmal.'

useHead({ title: `Pfadi Nünenen - ${title}` })
</script>

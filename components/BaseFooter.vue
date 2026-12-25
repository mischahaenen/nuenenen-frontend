<template>
  <footer v-if="footer">
    <ClientOnly>
      <NuxtImg
        class="full-width"
        :src="`svg/gantrisch_${
          colorMode.value === 'dark' ? 'dark' : 'white'
        }.svg`"
        :alt="`Berge in ${colorMode.value === 'dark' ? 'Dunkel' : 'Hell'}`"
        loading="lazy"
      ></NuxtImg>
      <template #fallback>
        <NuxtImg
          class="full-width"
          src="svg/gantrisch_white.svg"
          alt="Berge in Hell"
          loading="lazy"
        ></NuxtImg>
      </template>
    </ClientOnly>
    <div class="footer-content">
      <div>
        <h2>{{ footer.data.Title }}</h2>
        <ul>
          <li v-for="link of footer.data.Links" :key="link.Link">
            <a :href="link.Link" target="_blank">{{ link.Name }}</a>
          </li>
          <li>
            <a href="/datenschutz">Datenschutz</a>
          </li>
        </ul>
      </div>
      <div>
        <ClientOnly fallback-tag="h2" fallback="Dunkel-Modus gefällig?">
          <h2>{{ modeHeader }}</h2>
        </ClientOnly>
        <BaseColorSwitch></BaseColorSwitch>
      </div>
      <div>
        <h2>Soziale Medien</h2>
        <ul class="socialmedia-section">
          <li>
            <a href="https://www.instagram.com/pfadipink" target="_blank">
              <NuxtImg
                src="svg/instagram.svg"
                alt="Instagram Logo"
                loading="lazy"
                width="30"
                height="30"
              />Instagram</a
            >
          </li>
          <li>
            <a href="https://www.facebook.com/PfadiNuenenen/" target="_blank">
              <NuxtImg
                src="svg/facebook.svg"
                alt="Facebook Logo"
                loading="lazy"
                width="30"
                height="30"
              />Facebook</a
            >
          </li>
          <li>
            <a
              href="https://github.com/mischahaenen/nuenenen-frontend"
              target="_blank"
            >
              <NuxtImg
                src="svg/github.svg"
                alt="Github Logo"
                loading="lazy"
                width="30"
                height="30"
              />Github</a
            >
          </li>
        </ul>
      </div>
      <div class="sponsorLogo">
        <h2>Sponsoren</h2>
        <NuxtImg
          v-for="image of footer.data.Images"
          :key="image.name"
          :src="image.url"
          :alt="image.name"
          loading="lazy"
        />
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { useFooterApi } from '~/composables/api/modules/footer'

const { getFooter } = useFooterApi()
const colorMode = useColorMode()
const { data: footer, error } = await useAsyncData('footer', () => getFooter())

if (error.value) {
  throw createError({
    statusCode: 503,
    statusMessage: 'CMS unavailable',
    fatal: true,
  })
}

const modeHeader = computed(() => {
  return colorMode.value === 'dark'
    ? 'Hell-Modus gefällig?'
    : 'Dunkel-Modus gefällig?'
})
</script>

<style scoped lang="scss">
a,
ul,
li {
  text-decoration: none;
  list-style-type: none;
  padding-left: 0;
}

a:hover {
  text-decoration: underline;
}

footer {
  display: flex;
  flex-direction: column;
}

.footer-content {
  background-color: var(--color-accent-50);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-large);
  padding: var(--space-large);
}

.footer-content h2 {
  color: var(--color-primary-900);
}

.sponsorLogo {
  display: flex;
  flex-direction: column;
  gap: var(--space-small);
  img {
    width: 300px;
    height: auto;
  }
}

.socialmedia-section {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-small);
  a {
    display: flex;
    align-items: center;
    gap: var(--space-small);
    img {
      width: 30px;
      height: auto;
    }
  }
}

.dark-mode {
  .footer-content {
    background-color: var(--color-primary-700);
  }

  .footer-content h2 {
    color: var(--color-white);
  }
}

@media screen and (max-width: 768px) {
  .footer-content {
    padding: var(--space-medium);
    gap: var(--space-medium);
  }
}

@media screen and (max-width: 480px) {
  .footer-content {
    padding: var(--space-small) var(--space-medium);
    gap: var(--space-medium);
    flex-direction: column;
  }

  .sponsorLogo img {
    width: 200px;
  }
}
</style>

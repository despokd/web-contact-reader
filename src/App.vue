<template>
  <AppHeader
    home-href="#/contacts"
    :skip-label="$t('skip')"
    :navigation-label="$t('navigation')"
    @click="skipToContent"
  >
    <img src="/img/logo/logo-small-color.png" alt="" class="logo" />
    {{ $t("appName") }}
    <template #navigation>
      <Link
        v-for="name in pages"
        :key="name"
        :href="$router.resolve({ name }).href"
        :current="$route.name === name"
        standalone
        >{{ $t(`pages.${name}`) }}</Link
      >
      <Link
        href="https://github.com/despokd/web-contact-reader"
        target="_blank"
        :new-tab-label="$t('newTab')"
        standalone
        >GitHub</Link
      >
    </template>
    <template #actions>
      <LanguageSwitch />
      <ThemeSwitch
        :label="$t('theme.label')"
        :labels="{
          system: $t('theme.system'),
          dark: $t('theme.dark'),
          light: $t('theme.light'),
        }"
        variant="dropdown"
        minimal
      />
    </template>
  </AppHeader>

  <main id="main" ref="main" tabindex="-1">
    <router-view></router-view>
  </main>

  <Footer minimal :class="{ 'above-menu': $route.name === 'Contacts' }">
    <Mention
      :text="$t('inspiration.text')"
      :href="$t('inspiration.href')"
      :new-tab-label="$t('newTab')"
    />
  </Footer>
</template>

<style scoped>
.logo {
  height: 2.25rem;
}
/* keeps the end of the page clear of the action menu */
.above-menu {
  padding-block-end: calc(var(--kd-control) + 2 * var(--kd-space-4));
}
</style>

<script>
import {
  AppHeader,
  Footer,
  Link,
  Mention,
  ThemeSwitch,
} from "@despokd/kd-design-system-vue";
import LanguageSwitch from "@/components/LanguageSwitch.vue";

export default {
  components: { AppHeader, Footer, LanguageSwitch, Link, Mention, ThemeSwitch },
  data: () => ({
    pages: ["Contacts", "Privacy", "Imprint"],
  }),
  computed: {
    title() {
      return (
        this.$route.name && `${this.$t(`pages.${this.$route.name}`)} · Contact Reader`
      );
    },
  },
  watch: {
    title(title) {
      if (title) document.title = title;
    },
    "$route.name"(name, previous) {
      // a page change is silent for screen readers unless the focus moves
      if (previous) this.$refs.main.focus();
    },
  },
  methods: {
    // the router uses the hash, so "#main" would count as a page
    skipToContent(event) {
      if (!event.target.closest('a[href="#main"]')) return;
      event.preventDefault();
      this.$refs.main.focus();
    },
  },
};
</script>

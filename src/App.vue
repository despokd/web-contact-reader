<template>
  <AppHeader home-href="#/contacts" @click="skipToContent">
    <img src="/img/logo/logo-small-color.png" alt="" class="logo" />
    Contact reader
    <template #navigation>
      <Link
        v-for="name in pages"
        :key="name"
        :href="$router.resolve({ name }).href"
        :current="$route.name === name"
        standalone
        >{{ name }}</Link
      >
    </template>
    <template #actions>
      <ThemeSwitch variant="dropdown" minimal />
    </template>
  </AppHeader>

  <main id="main" ref="main" tabindex="-1">
    <router-view></router-view>
  </main>
</template>

<style scoped>
.logo {
  height: 2.25rem;
}
</style>

<script>
import { AppHeader, Link, ThemeSwitch } from "@despokd/kd-design-system-vue";

export default {
  components: { AppHeader, Link, ThemeSwitch },
  data: () => ({
    pages: ["Contacts", "Privacy", "About"],
  }),
  watch: {
    "$route.name"(name, previous) {
      document.title = `${name} · Contact Reader`;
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

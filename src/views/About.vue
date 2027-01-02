<template>
  <div class="text-page">
    <Title :level="1">About</Title>
    <Article>
      <p>
        Web based contact reader. Import with vcf-files and manage your contacts without
        accounts or native app.
      </p>
      <p>&copy; {{ year }} Kilian Domaratius</p>
      <p>
        <Link href="https://github.com/despokd/web-contact-reader" target="_blank"
          >View project on GitHub</Link
        >
      </p>
      <p>
        <Link :href="$router.resolve({ name: 'Privacy' }).href">Privacy policy</Link>
      </p>
      <h2>Imprint</h2>
      <!-- static, trusted text from ./legal.js -->
      <div v-html="imprint"></div>
    </Article>
  </div>
</template>

<script>
import { Article, Link, Title } from "@despokd/kd-design-system-vue";
import { imprint } from "./legal.js";

export default {
  components: { Article, Link, Title },
  data: () => ({
    year: new Date().getFullYear(),
    imprint,
  }),
};
</script>

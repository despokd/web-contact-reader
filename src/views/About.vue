<template>
  <div class="about">
    <v-col class="text-center">
      <v-img class="mx-auto" max-width="150" src="/img/logo/logo-small-color.png"></v-img>
      <h2 class="py-3">Contact reader</h2>
      <p>
        Web based contact reader.<br />Import with vcf-files and manage your contacts
        without accounts or native app.<br />
      </p>
      <v-btn href="https://github.com/despokd/web-contact-reader" target="_blank">
        View project on github
      </v-btn>

      <p class="pt-6">&copy; {{ year }} Kilian Domaratius</p>
    </v-col>
    <v-divider></v-divider>
    <v-col cols="12" class="legal mt-3">
      <h2>Imprint</h2>
      <!-- static, trusted text from ./legal.js -->
      <div v-html="imprint"></div>

      <h2>Privacy policy</h2>
      <div v-html="privacyPolicy"></div>
    </v-col>
  </div>
</template>

<script>
import { imprint, privacyPolicy } from "./legal.js";

export default {
  data: () => ({
    year: new Date().getFullYear(),
    imprint,
    privacyPolicy,
  }),
};
</script>

<style>
.legal h2 {
  margin-top: 1.5em;
}
.legal h3,
.legal h4 {
  margin-top: 1em;
}
.legal p,
.legal ul,
.legal dl {
  margin-bottom: 0.75em;
}
.legal ul {
  padding-left: 1.5em;
}
.legal dt {
  font-weight: bold;
}
.legal dd {
  margin-left: 1.5em;
}
</style>

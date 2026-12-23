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
      <v-btn variant="text" color="primary" :to="{ name: 'Privacy' }">Privacy policy</v-btn>
    </v-col>
    <v-divider></v-divider>
    <v-col cols="12" class="legal mt-3">
      <h2>Imprint</h2>
      <!-- static, trusted text from ./legal.js -->
      <div v-html="imprint"></div>
    </v-col>
  </div>
</template>

<script>
import { imprint } from "./legal.js";

export default {
  data: () => ({
    year: new Date().getFullYear(),
    imprint,
  }),
};
</script>

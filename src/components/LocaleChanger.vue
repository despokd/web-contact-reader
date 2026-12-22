<template>
  <div class="LocaleChanger">
    <v-menu transition="slide-y-transition" location="bottom">
      <template #activator="{ props }">
        <div v-bind="props" class="current">
          <img :src="flag(langs[current])" :alt="langs[current]" />
        </div>
      </template>
      <v-list class="LocaleChangerMenu">
        <v-list-item v-for="(lang, i) in langs" :key="i" @click="changeLang(lang, i)">
          <div class="LocaleChangerMenu__content">
            <img :src="flag(lang)" :alt="lang" />
            <span>{{ lang }}</span>
          </div>
        </v-list-item>
      </v-list>
    </v-menu>
  </div>
</template>

<script>
import { languages } from "../lang";

export default {
  name: "LocaleChanger",
  data() {
    return {
      langs: languages,
      current: 0,
    };
  },
  created() {
    this.current = this.langs.findIndex((e) => e == this.$i18n.locale);
    if (this.current == -1) this.current = 0;
  },
  methods: {
    flag(lang) {
      return new URL(`../assets/flags/${lang}.png`, import.meta.url).href;
    },
    changeLang(lang, i) {
      this.$i18n.locale = lang;
      this.$vuetify.locale.current = lang;
      this.current = i;
    },
  },
};
</script>

<style>
.LocaleChanger .current {
  display: flex;
  align-items: center;
  cursor: pointer;
}
.LocaleChanger img {
  height: 35px;
}
.LocaleChangerMenu__content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 0;
  text-transform: uppercase;
  font-size: 10px;
  color: #888888;
}
.LocaleChangerMenu__content img {
  height: 35px;
}
.LocaleChangerMenu__content span {
  margin-left: 10px;
}
</style>

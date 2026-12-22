<template>
  <v-app id="inspire">
    <v-navigation-drawer v-model="drawer">
      <template #prepend>
        <v-list-item
          lines="two"
          prepend-avatar="/img/logo/logo-small-color.png"
          subtitle="No accounts or apps"
        >
          <template #title>
            <span class="title text-title-large">Contact reader</span>
          </template>
        </v-list-item>
      </template>

      <v-divider></v-divider>

      <v-list density="compact" nav>
        <v-list-item
          v-for="item in items"
          :key="item.title"
          :to="item.to"
          :prepend-icon="item.icon"
          :title="item.title"
        ></v-list-item>
      </v-list>
    </v-navigation-drawer>

    <v-app-bar>
      <v-app-bar-nav-icon
        aria-label="Toggle navigation"
        @click="drawer = !drawer"
      ></v-app-bar-nav-icon>

      <v-app-bar-title>{{ $route.name }}</v-app-bar-title>
    </v-app-bar>

    <v-main>
      <v-container fluid>
        <router-view></router-view>
      </v-container>
    </v-main>
  </v-app>
</template>

<style>
.title {
  text-transform: capitalize;
}
</style>

<script>
export default {
  data: () => ({
    drawer: null,
    items: [
      { title: "Contacts", icon: "mdi-contacts", to: { name: "Contacts" } },
      {
        title: "About",
        icon: "mdi-information-outline",
        to: { name: "About" },
      },
    ],
  }),
};
</script>

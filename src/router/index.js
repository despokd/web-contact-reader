import { createRouter, createWebHashHistory } from "vue-router";

const routes = [
  {
    path: "/",
    redirect: "/contacts",
    name: "Home",
  },
  {
    path: "/contacts",
    name: "Contacts",
    component: () => import("@/views/Contacts.vue"),
  },
  {
    path: "/privacy",
    name: "Privacy",
    component: () => import("@/views/Privacy.vue"),
  },
  {
    path: "/imprint",
    name: "Imprint",
    component: () => import("@/views/Imprint.vue"),
  },
  {
    // the imprint used to be on this page
    path: "/about",
    redirect: "/imprint",
  },
];

export default createRouter({
  history: createWebHashHistory(),
  routes,
});

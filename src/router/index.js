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
  {
    path: "/:path(.*)*",
    name: "NotFound",
    component: () => import("@/views/NotFound.vue"),
  },
];

// The server may answer an unknown address with this page. The router reads only
// the hash, so the path moves there and ends at the page or at the 404 page.
if (!["/", "/index.html"].includes(location.pathname)) {
  history.replaceState(null, "", `/#${location.pathname}`);
}

export default createRouter({
  history: createWebHashHistory(),
  routes,
});

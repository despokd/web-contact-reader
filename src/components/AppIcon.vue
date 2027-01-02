<template>
  <svg
    viewBox="0 0 20 20"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    aria-hidden="true"
  >
    <path :d="paths[name]" />
  </svg>
</template>

<script>
// line icons on KD's 20px grid
const paths = {
  add: "M10 3v14M3 10h14",
  calendar: "M3 4h14v13H3zM3 8h14M7 2v4M13 2v4",
  camera: "M2 6h4l2-3h4l2 3h4v11H2zM10 8l3 2v3l-3 2-3-2v-3z",
  delete: "M3 5h14M8 5V2h4v3M5 5l1 13h8l1-13M8 8v7M12 8v7",
  edit: "M3 17l1-4L14 3l3 3L7 16zM12 5l3 3",
  export: "M10 2v11M5 8l5 5 5-5M3 18h14",
  import: "M10 14V3M5 8l5-5 5 5M3 18h14",
  mail: "M2 4h16v12H2zM2 5l8 6 8-6",
  note: "M4 2h12v16H4zM7 7h6M7 10h6M7 13h4",
  open: "M9 4H3v13h13v-6M12 3h5v5M17 3l-8 8",
  organization: "M3 18V3h9v15M12 8h5v10M2 18h16M6 7h3M6 11h3M6 15h3",
  person: "M10 2l4 2v4l-4 2-4-2V4zM2 18v-3l5-3h6l5 3v3z",
  phone: "M3 2h4l2 5-2 2 4 4 2-2 5 2v4h-3L3 5z",
  pin: "M10 18L4 10V5l3-3h6l3 3v5zM8 6h4v3H8z",
  web: "M6 2h8l4 4v8l-4 4H6l-4-4V6zM2 10h16M10 2L7 6v8l3 4 3-4V6z",
};

export default {
  name: "app-icon",
  props: { name: { type: String, required: true } },
  created() {
    this.paths = paths;
  },
};
</script>

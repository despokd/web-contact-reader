<template>
  <MultiSelect v-model:value="value" label="Attributes" :options="options" />
</template>

<script>
import { MultiSelect } from "@despokd/kd-design-system-vue";

// the vCard types of an entry; "Other" is stored as a missing type
export default {
  name: "type-select",
  components: { MultiSelect },
  props: {
    types: { type: Array, default: () => [] },
    kinds: { type: Array, required: true },
  },
  emits: ["update:types"],
  computed: {
    value: {
      get() {
        return this.types.flat().map((type) => type ?? "");
      },
      set(value) {
        this.$emit(
          "update:types",
          value.map((type) => type || null)
        );
      },
    },
    options() {
      const known = this.kinds.map(({ name, value }) => ({ label: name, value: value ?? "" }));
      // imported files can hold types that are not offered here
      const others = this.value.filter((type) => !known.some(({ value }) => value === type));
      return [...known, ...[...new Set(others)].map((type) => ({ label: type, value: type }))];
    },
  },
};
</script>

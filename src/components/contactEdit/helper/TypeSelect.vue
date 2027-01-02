<template>
  <MultiSelect
    v-model:value="value"
    :label="$t('edit.attributes')"
    :empty-label="$t('edit.noAttributes')"
    :options="options"
  />
</template>

<script>
import { MultiSelect } from "@despokd/kd-design-system-vue";

// the vCard types of an entry; "Other" is stored as a missing type
export default {
  name: "type-select",
  components: { MultiSelect },
  props: {
    types: { type: Array, default: () => [] },
    /** the types to choose from, null is "Other" */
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
          value.map((type) => type || null),
        );
      },
    },
    options() {
      const known = this.kinds.map((kind) => ({
        label: this.$t(`type.${kind ?? "other"}`),
        value: kind ?? "",
      }));
      // imported files can hold types that are not offered here
      const others = this.value.filter(
        (type) => !known.some(({ value }) => value === type),
      );
      return [
        ...known,
        ...[...new Set(others)].map((type) => ({ label: type, value: type })),
      ];
    },
  },
};
</script>

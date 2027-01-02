<template>
  <TextField
    :value="value"
    :error="left && !pattern.test(value) ? message : undefined"
    @update:value="$emit('update:value', $event)"
    @blur="left = true"
  />
</template>

<script>
import { TextField } from "@despokd/kd-design-system-vue";

// a text field that says what is wrong once it has been left; the contact can still be saved
export default {
  name: "checked-field",
  components: { TextField },
  props: {
    value: { type: String, default: "" },
    pattern: { type: RegExp, required: true },
    message: { type: String, required: true },
  },
  emits: ["update:value"],
  data: () => ({ left: false }),
};
</script>

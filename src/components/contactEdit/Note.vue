<template>
  <EntryGroup
    :label="$t('note.label')"
    :noun="$t('note.noun')"
    icon="note"
    :entries="isOpen ? [note] : []"
    :max="1"
    @add="isOpen = true"
    @remove="remove()"
  >
    <TextField
      :value="note"
      :label="$t('note.label')"
      multiline
      @update:value="$emit('update:note', $event)"
    />
  </EntryGroup>
</template>

<script>
import { TextField } from "@despokd/kd-design-system-vue";
import EntryGroup from "@/components/contactEdit/helper/EntryGroup.vue";

export default {
  name: "contact-edit-note",
  components: { EntryGroup, TextField },
  props: {
    note: {
      default: "",
      type: String,
    },
  },
  emits: ["update:note"],
  data() {
    return { isOpen: this.note.trim() !== "" };
  },
  methods: {
    remove() {
      this.isOpen = false;
      this.$emit("update:note", "");
    },
  },
};
</script>

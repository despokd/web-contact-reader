<template>
  <Modal
    :open="open"
    :heading="heading"
    :close-label="$t('close')"
    @update:open="$emit('cancel')"
  >
    {{ text }}
    <template #actions>
      <Button variant="secondary" @click="$emit('cancel')">{{
        cancelLabel || $t("cancel")
      }}</Button>
      <Button variant="danger" @click="$emit('confirm')">{{ confirmLabel }}</Button>
    </template>
  </Modal>
</template>

<script>
import { Button, Modal } from "@despokd/kd-design-system-vue";

// asks before something is lost
export default {
  name: "confirm-dialog",
  components: { Button, Modal },
  props: {
    open: { type: Boolean, required: true },
    heading: { type: String, required: true },
    text: { type: String, required: true },
    confirmLabel: { type: String, required: true },
    cancelLabel: { type: String, default: undefined },
  },
  emits: ["cancel", "confirm"],
};
</script>

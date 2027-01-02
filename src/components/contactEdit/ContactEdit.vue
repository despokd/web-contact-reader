<template>
  <Modal
    :open="open"
    :heading="draft.name.full || 'New contact'"
    size="large"
    @update:open="cancel()"
  >
    <!-- an invalid birthday keeps the form from being sent, everything else can be saved as it is -->
    <form v-if="open" :id="formId" @submit.prevent="$emit('saved', clone(draft))">
      <EditImg :contact="draft" />
      <EditName :name="draft.name" />
      <EditTel :tel="draft.tel" />
      <EditEmail :email="draft.email" />
      <EditOrg :org="draft.org" />
      <EditAdr :adr="draft.adr" />
      <EditUrl :url="draft.url" />
      <EditBday :bday="draft.bday" />
      <EditNote v-model:note="draft.note" />
    </form>
    <template #actions>
      <Button
        v-if="'id' in contact"
        variant="danger"
        class="delete"
        @click="$emit('deleted', contact)"
      >
        Delete
      </Button>
      <Button variant="secondary" @click="cancel()">Cancel</Button>
      <Button type="submit" :form="formId">Save</Button>
    </template>
  </Modal>

  <ConfirmDialog
    :open="askDiscard"
    heading="Discard changes?"
    text="What you changed in this contact is not saved yet."
    confirm-label="Discard changes"
    cancel-label="Keep editing"
    @cancel="askDiscard = false"
    @confirm="close()"
  />
</template>

<style scoped>
.delete {
  margin-inline-end: auto;
}
</style>

<script>
import { Button, Modal } from "@despokd/kd-design-system-vue";
import ConfirmDialog from "@/components/ConfirmDialog.vue";
import EditImg from "@/components/contactEdit/Img.vue";
import EditName from "@/components/contactEdit/Name.vue";
import EditTel from "@/components/contactEdit/Tel.vue";
import EditEmail from "@/components/contactEdit/Email.vue";
import EditOrg from "@/components/contactEdit/Org.vue";
import EditAdr from "@/components/contactEdit/Adr.vue";
import EditUrl from "@/components/contactEdit/Url.vue";
import EditBday from "@/components/contactEdit/Bday.vue";
import EditNote from "@/components/contactEdit/Note.vue";

const clone = (contact) => JSON.parse(JSON.stringify(contact));

export default {
  name: "contact-edit",
  components: {
    Button,
    ConfirmDialog,
    Modal,
    EditImg,
    EditName,
    EditTel,
    EditEmail,
    EditOrg,
    EditAdr,
    EditUrl,
    EditBday,
    EditNote,
  },
  props: {
    open: { type: Boolean, required: true },
    contact: { type: Object, required: true },
  },
  emits: ["saved", "deleted", "closed"],
  data() {
    return {
      askDiscard: false,
      draft: clone(this.contact),
      formId: "contact-form",
    };
  },
  watch: {
    open(open) {
      // start every edit from the current contact, not from a previous unsaved draft
      if (open) this.draft = clone(this.contact);
    },
  },
  methods: {
    clone,
    cancel() {
      if (JSON.stringify(this.draft) === JSON.stringify(this.contact)) this.close();
      else this.askDiscard = true;
    },
    close() {
      this.askDiscard = false;
      this.$emit("closed");
    },
  },
};
</script>

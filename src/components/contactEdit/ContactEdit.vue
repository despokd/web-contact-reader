<template>
  <div class="contact-edit">
    <v-btn icon variant="text" @click="dialog = true" aria-label="Edit contact">
      <v-icon> mdi-pencil </v-icon>
    </v-btn>
    <v-btn icon variant="text" @click="deleteContact()" aria-label="Delete contact">
      <v-icon> mdi-delete </v-icon>
    </v-btn>

    <v-dialog v-model="dialog" max-width="500px" :fullscreen="isMobile">
      <v-card>
        <v-toolbar v-if="isMobile">
          <v-btn icon variant="text" @click="dialog = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
          <v-toolbar-title>{{ cachedContact.name.full }}</v-toolbar-title>
          <v-spacer> </v-spacer>
          <v-btn color="primary" @click="save()">
            <v-icon start> mdi-content-save </v-icon>Save
          </v-btn>
        </v-toolbar>

        <v-card-title>
          <EditImg :contact="cachedContact" :color="color" />
        </v-card-title>

        <v-card-text>
          <EditName :name="cachedContact.name" />
          <EditTel :tel="cachedContact.tel" />
          <EditEmail :email="cachedContact.email" />
          <EditOrg :org="cachedContact.org" />
          <EditAdr :adr="cachedContact.adr" />
          <EditUrl :url="cachedContact.url" />
          <EditBday :bday="cachedContact.bday" />
          <EditNote v-model:note="cachedContact.note" />
        </v-card-text>

        <v-card-actions class="pb-3">
          <v-btn color="error" variant="text" :block="isMobile" @click="deleteContact()">
            <v-icon start> mdi-delete </v-icon>
            Delete
          </v-btn>
          <v-spacer v-if="!isMobile"></v-spacer>
          <v-btn v-if="!isMobile" color="primary" variant="text" @click="cancel()">
            Cancel
          </v-btn>
          <v-btn v-if="!isMobile" color="primary" @click="save()">
            <v-icon start> mdi-content-save </v-icon>Save
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import EditImg from "@/components/contactEdit/Img.vue";
import EditName from "@/components/contactEdit/Name.vue";
import EditTel from "@/components/contactEdit/Tel.vue";
import EditEmail from "@/components/contactEdit/Email.vue";
import EditOrg from "@/components/contactEdit/Org.vue";
import EditAdr from "@/components/contactEdit/Adr.vue";
import EditUrl from "@/components/contactEdit/Url.vue";
import EditBday from "@/components/contactEdit/Bday.vue";
import EditNote from "@/components/contactEdit/Note.vue";

export default {
  name: "contact-edit",
  components: {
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
    contact: { type: Object, required: true },
    color: {
      type: String,
      default: "#" + ((Math.random() * 0xffffff) << 0).toString(16),
    },
  },
  emits: ["saved", "deleted"],
  data: () => {
    return {
      dialog: false,
      cachedContact: {},
    };
  },
  created() {
    this.setCachedContact();
  },
  computed: {
    isMobile() {
      // show dialog as fullscreen for mobile screens
      return this.$vuetify.display.height <= 960;
    },
  },
  watch: {
    dialog(open) {
      // start every edit from the current contact, not from a previous unsaved draft
      if (open) this.setCachedContact();
    },
  },
  methods: {
    setCachedContact() {
      this.cachedContact = JSON.parse(JSON.stringify(this.contact));
    },
    save() {
      this.dialog = false;
      this.$emit("saved", JSON.parse(JSON.stringify(this.cachedContact)));
    },
    cancel() {
      this.dialog = false;
      this.setCachedContact();
    },
    deleteContact() {
      this.dialog = false;
      this.$emit("deleted", this.contact);
    },
  },
};
</script>

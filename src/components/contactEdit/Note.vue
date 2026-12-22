<template>
  <div class="contact-edit-note">
    <v-row>
      <v-col cols="1">
        <SectionIcon section="Notes" icon="mdi-note-text" />
      </v-col>
      <v-col cols="11">
        <v-container>
          <v-row v-if="note.length > 0">
            <v-col cols="11">
              <v-textarea
                :model-value="note"
                @update:model-value="$emit('update:note', $event)"
                rows="1"
                auto-grow
                density="compact"
                label="Notes"
              ></v-textarea>
            </v-col>
            <v-col cols="1">
              <v-btn
                color="error"
                icon
                variant="text"
                aria-label="Delete note"
                @click="deleteNote()"
                class="ml-n1"
              >
                <v-icon size="small">mdi-delete</v-icon>
              </v-btn>
            </v-col>
          </v-row>
          <v-row v-if="note.length <= 0">
            <v-col>
              <v-btn
                color="primary"
                size="small"
                @click="addNote()"
                variant="text"
                style="margin-top: 2px"
                :class="note.length > 0 ? 'mt-n8' : ''"
              >
                <v-icon start>mdi-plus</v-icon>
                Add note
              </v-btn>
            </v-col>
          </v-row>
        </v-container>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import SectionIcon from "@/components/contactEdit/helper/SectionIcon.vue";

export default {
  name: "contact-edit-note",
  props: {
    note: {
      default: "",
      type: String,
    },
  },
  emits: ["update:note"],
  components: {
    SectionIcon,
  },
  methods: {
    addNote() {
      this.$emit("update:note", " ");
    },
    deleteNote() {
      this.$emit("update:note", "");
    },
  },
};
</script>

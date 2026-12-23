<template>
  <div class="contact-edit-org">
    <v-row>
      <v-col cols="1">
        <SectionIcon section="Organization" icon="mdi-office-building" />
      </v-col>
      <v-col cols="11">
        <v-container>
          <v-row v-for="(orgItem, index) in org" :key="index">
            <v-col cols="11">
              <v-text-field
                v-model="orgItem.org"
                density="compact"
                label="Organization"
              ></v-text-field>
            </v-col>
            <v-col cols="1">
              <v-btn
                color="error"
                icon
                variant="text"
                aria-label="Delete organization"
                @click="deleteOrg(index)"
                class="ml-n1"
              >
                <v-icon size="small">mdi-delete</v-icon>
              </v-btn>
            </v-col>
            <v-col cols="11" class="mt-n5">
              <v-text-field v-model="orgItem.title" density="compact" label="Title"></v-text-field>
            </v-col>
          </v-row>
          <v-row>
            <v-col>
              <v-btn
                color="primary"
                size="small"
                @click="addOrg()"
                variant="text"
                style="margin-top: 2px"
                :class="org.length > 0 ? 'mt-n8' : ''"
              >
                <v-icon start>mdi-plus</v-icon>
                Add organization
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
  name: "contact-edit-org",
  props: {
    org: {
      default: () => [],
      type: Array,
    },
  },
  components: {
    SectionIcon,
  },
  methods: {
    addOrg() {
      this.org.push({
        org: "",
        title: "",
      });
    },
    deleteOrg(index) {
      this.org.splice(index, 1);
    },
  },
};
</script>

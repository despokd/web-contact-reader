<template>
  <div class="contact-edit-email">
    <v-row>
      <v-col cols="1">
        <SectionIcon section="E-mail" icon="mdi-email" />
      </v-col>
      <v-col cols="11">
        <v-container>
          <v-row v-for="(emailItem, index) in email" :key="index">
            <v-col cols="5">
              <v-select
                v-model="emailItem.type"
                :items="attr"
                item-title="name"
                item-value="value"
                multiple
                density="compact"
                label="Attributes"
              ></v-select>
            </v-col>
            <v-col cols="6">
              <v-text-field
                v-model="emailItem.email"
                density="compact"
                :rules="[rules.email]"
                label="E-mail"
              ></v-text-field>
            </v-col>
            <v-col cols="1">
              <v-btn
                color="error"
                icon
                variant="text"
                aria-label="Delete e-mail"
                @click="deleteEmail(index)"
                class="ml-n1"
              >
                <v-icon size="small">mdi-delete</v-icon>
              </v-btn>
            </v-col>
          </v-row>
          <v-row>
            <v-col>
              <v-btn
                color="primary"
                size="small"
                @click="addEmail()"
                variant="text"
                style="margin-top: 2px"
                :class="email.length > 0 ? 'mt-n8' : ''"
              >
                <v-icon start>mdi-plus</v-icon>
                Add e-mail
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
  name: "contact-edit-email",
  props: {
    email: {
      default: () => [],
      type: Array,
    },
  },
  components: {
    SectionIcon,
  },
  data: () => {
    return {
      attr: [
        { name: "Default", value: "pref" },
        { name: "Home", value: "home" },
        { name: "Work", value: "work" },
        { name: "Other", value: null },
      ],
      rules: {
        email: (value) => {
          const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
          return pattern.test(value) || "Invalid e-mail.";
        },
      },
    };
  },
  methods: {
    addEmail() {
      this.email.push({
        email: "",
        type: ["home"],
      });
    },
    deleteEmail(index) {
      this.email.splice(index, 1);
    },
  },
};
</script>

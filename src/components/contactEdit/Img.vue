<template>
  <div class="contact-edit-img mt-3" style="width: 100%">
    <v-row justify="center">
      <v-col cols="12" class="d-flex justify-center">
        <v-badge
          location="bottom end"
          offset-x="12"
          offset-y="12"
          bordered
          color="primary"
          icon="mdi-pencil"
        >
          <v-avatar
            :color="color"
            size="100"
            class="editImage avatar-gradient"
            tabindex="0"
            role="button"
            aria-label="Edit contact image"
            @click="editImage = !editImage"
            @keydown.enter="editImage = !editImage"
          >
            <v-img v-if="img" :src="img.src" :alt="contact.name.full" />
            <span v-else class="text-headline-medium text-white">{{ contact.name.short }}</span>
          </v-avatar>
        </v-badge>
      </v-col>
      <v-col cols="12" v-if="editImage" class="d-flex justify-center">
        <v-btn v-if="img" variant="text" color="error" @click="removeAll()">
          <v-icon start>mdi-delete</v-icon>Delete
        </v-btn>
        <v-btn color="primary" @click="uploadImage()">
          <v-icon start>mdi-camera</v-icon>Add new
        </v-btn>
      </v-col>
      <v-col class="d-flex justify-center">
        <p>{{ contact.name.full }}</p>
      </v-col>
    </v-row>

    <input
      ref="fileInput"
      type="file"
      class="d-none"
      aria-hidden="true"
      accept="image/*"
      @change="readFile($event)"
    />

    <v-dialog
      v-model="openCropper"
      max-width="800px"
      @after-enter="initCropper()"
      @after-leave="openCropper || destroyCropper()"
    >
      <v-card :loading="loading">
        <v-card-title>Crop image</v-card-title>
        <v-card-text>
          <div ref="cropWrap" class="cropper-wrap"></div>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="primary" variant="text" @click="closeCropping()">Cancel</v-btn>
          <v-btn color="primary" variant="flat" :disabled="loading" @click="save()">
            <v-icon start>mdi-content-save</v-icon>Save
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<style scoped>
.editImage {
  transition: 0.3s ease;
}
.editImage:focus,
.editImage:hover {
  opacity: 0.5;
  cursor: pointer;
}
</style>

<style>
/* cropper elements are created at runtime, so they can't be styled scoped */
.cropper-wrap cropper-canvas {
  height: 50vh;
}
</style>

<script>
import Cropper from "cropperjs";

// square selection, image locked inside the canvas
const cropperTemplate = `
<cropper-canvas>
  <cropper-image></cropper-image>
  <cropper-shade hidden></cropper-shade>
  <cropper-handle action="select" plain></cropper-handle>
  <cropper-selection initial-coverage="0.8" aspect-ratio="1" movable resizable outlined>
    <cropper-grid role="grid" bordered covered></cropper-grid>
    <cropper-crosshair centered></cropper-crosshair>
    <cropper-handle action="move" theme-color="rgba(255, 255, 255, 0.35)"></cropper-handle>
    <cropper-handle action="n-resize"></cropper-handle>
    <cropper-handle action="e-resize"></cropper-handle>
    <cropper-handle action="s-resize"></cropper-handle>
    <cropper-handle action="w-resize"></cropper-handle>
    <cropper-handle action="ne-resize"></cropper-handle>
    <cropper-handle action="nw-resize"></cropper-handle>
    <cropper-handle action="se-resize"></cropper-handle>
    <cropper-handle action="sw-resize"></cropper-handle>
  </cropper-selection>
</cropper-canvas>`;

// size of the stored (square) contact image in pixels
const outputSize = 512;

export default {
  name: "contact-edit-img",
  props: {
    contact: { type: Object, required: true },
    color: { type: String, default: undefined },
  },
  data() {
    return {
      editImage: false,
      openCropper: false,
      loading: true,
    };
  },
  computed: {
    img() {
      return this.contact.img.at(-1);
    },
  },
  created() {
    // not reactive on purpose: Vue must not proxy the cropper's custom elements
    this.cropper = null;
    this.imageSrc = null;
  },
  beforeUnmount() {
    this.destroyCropper();
  },
  methods: {
    uploadImage() {
      this.$refs.fileInput.click();
      this.editImage = false;
    },
    readFile(event) {
      const file = event.target.files[0];
      event.target.value = ""; // allow picking the same file again
      if (!file) return;

      this.destroyCropper();
      this.loading = true;
      this.openCropper = true;

      const reader = new FileReader();
      reader.addEventListener("load", (e) => {
        this.imageSrc = e.target.result;
        this.initCropper();
      });
      reader.readAsDataURL(file);
    },
    // runs once the file is read and the dialog has finished opening, whichever is last;
    // the selection is measured on screen, so the dialog must not be mid-transition
    async initCropper() {
      const wrap = this.$refs.cropWrap;
      if (!this.imageSrc || !wrap || this.cropper || !this.openCropper) return;
      if (wrap.closest(".v-overlay__content")?.getAnimations().length) return;

      // a fresh <img> each time: destroy() removes it together with the cropper
      const image = document.createElement("img");
      image.alt = "Image to be cropped";
      image.src = this.imageSrc;
      wrap.replaceChildren(image);
      this.cropper = new Cropper(image, { template: cropperTemplate });
      await this.cropper.getCropperImage().$ready();
      await new Promise((resolve) => requestAnimationFrame(resolve)); // wait for the image to be laid out
      this.limitSelectionToImage();
      this.loading = false;
    },
    // keep the selection inside the image (like viewMode 3 in Cropper.js v1)
    limitSelectionToImage() {
      const canvas = this.cropper.getCropperCanvas();
      const image = this.cropper.getCropperImage();
      const selection = this.cropper.getCropperSelection();

      const imageBounds = () => {
        const c = canvas.getBoundingClientRect();
        const i = image.getBoundingClientRect();
        return { x: i.left - c.left, y: i.top - c.top, width: i.width, height: i.height };
      };
      const inside = (rect) => {
        const b = imageBounds();
        return (
          rect.x >= b.x - 1 &&
          rect.y >= b.y - 1 &&
          rect.x + rect.width <= b.x + b.width + 1 &&
          rect.y + rect.height <= b.y + b.height + 1
        );
      };

      selection.addEventListener("change", (event) => {
        if (!inside(event.detail)) event.preventDefault();
      });

      // start with a centered square covering 80% of the image's shorter side
      const b = imageBounds();
      const size = Math.min(b.width, b.height) * 0.8;
      selection.$change(b.x + (b.width - size) / 2, b.y + (b.height - size) / 2, size, size);
    },
    closeCropping() {
      this.openCropper = false;
    },
    destroyCropper() {
      if (this.cropper) {
        this.cropper.destroy();
        this.cropper = null;
      }
      this.imageSrc = null;
    },
    async save() {
      const canvas = await this.cropper
        .getCropperSelection()
        .$toCanvas({ width: outputSize, height: outputSize });
      const src = canvas.toDataURL("image/jpeg");
      this.contact.img.push({
        data: src.slice("data:image/jpeg;base64,".length),
        encoding: "BASE64",
        src: src,
        type: "jpeg",
      });
      this.closeCropping();
    },
    removeAll() {
      this.contact.img.splice(0);
      this.editImage = false;
    },
  },
};
</script>

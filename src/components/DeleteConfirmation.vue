<template>
  <v-dialog v-model="dialog" max-width="290" persistent>
    <v-card>
      <v-card-title class="text-wrap">{{ lang('delete-confirmation-title') }}</v-card-title>
      <v-card-text>{{ lang('delete-confirmation-content') }}</v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn color="grey" variant="text" @click="dialog = false">{{ lang('cancel') }}</v-btn>
        <v-btn class="confirm-delete-button" color="primary" variant="text" @click="handleDelete">
          {{ lang('delete') }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import Language from '../mixins/Language.js';
import { VBtn, VCard, VCardActions, VCardText, VCardTitle, VDialog, VSpacer } from 'vuetify/components';

export default {
  name: 'DeleteConfirmation',
  components: { VBtn, VCard, VCardActions, VCardText, VCardTitle, VDialog, VSpacer },
  mixins: [Language],
  props: {
    callback: {
      type: Function,
      required: true,
    },
    texts: {
      type: Object,
      default: undefined,
    },
  },
  data() {
    return {
      ids: [],
      dialog: false,
    };
  },
  methods: {
    open(ids) {
      this.ids = ids;
      this.dialog = true;
    },
    handleDelete() {
      this.callback(this.ids);
      this.dialog = false;
    },
  },
};
</script>

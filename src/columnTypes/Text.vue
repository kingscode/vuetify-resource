<template>
  <div class="column type-text">
    <v-tooltip v-if="typeof tableColumn.tooltip !== 'undefined'" location="right">
      <template #activator="{ props }">
        <span v-bind="props">{{ content }}</span>
      </template>
      <span v-html="item[tableColumn.tooltip]"></span>
    </v-tooltip>

    <span v-else>{{ content }}</span>
  </div>
</template>

<script>
import { VTooltip } from 'vuetify/components';

export default {
  name: 'TextType',
  components: { VTooltip },
  props: {
    content: {
      type: null,
      default: undefined,
    },
    item: {
      type: Object,
      default: () => ({}),
    },
    tableColumn: {
      type: Object,
      default: () => ({}),
    },
  },
};
</script>

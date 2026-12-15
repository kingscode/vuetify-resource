<template>
  <div v-if="modelValue" class="indicator-overlay-wrapper">
    <div class="overlay"></div>
    <div class="indicator-wrapper">
      <v-progress-circular :size="70" :width="7" color="white" indeterminate />
    </div>
  </div>
</template>

<script>
import { VProgressCircular } from 'vuetify/components';

export default {
  name: 'ActivityOverlay',
  components: { VProgressCircular },
  props: {
    modelValue: {
      type: Boolean,
      default: false,
    },
  },
};
</script>

<style scoped>
.indicator-overlay-wrapper .overlay {
  position: absolute;
  inset: 0;
  background: #000000;
  opacity: 0.4;
  z-index: 99;
}

.indicator-overlay-wrapper .indicator-wrapper {
  position: absolute;
  left: 50%;
  top: 50%;
  margin-left: -35px;
  margin-top: -35px;
  z-index: 100;
}
</style>

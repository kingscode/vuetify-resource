import VuetifyResource from './VuetifyResource.vue';
import { setOptions } from './options.js';
import TextColumn from './columnTypes/Text.vue';
import CheckboxColumn from './columnTypes/Checkbox.vue';
import defaultTexts from './texts.js';

/**
 * VuetifyResource.use({ style: {...} }) sets the global options, like it did in version 2.
 */
VuetifyResource.use = setOptions;

export default VuetifyResource;
export { VuetifyResource, setOptions, TextColumn, CheckboxColumn, defaultTexts };

<template>
  <div :class="resourceHtmlClass" :style="$attrs.style">
    <v-dialog
      v-model="dialog.create"
      fullscreen
      scrollable
      :scrim="false"
      transition="dialog-bottom-transition"
    >
      <v-card v-if="dialog.create" class="dialog-create-card">
        <v-toolbar color="primary" style="flex: 0 0 auto">
          <v-btn icon="$close" @click="dialog.create = false" />
          <v-toolbar-title>{{ meta.name }}</v-toolbar-title>
          <v-spacer />
          <v-toolbar-items>
            <slot name="createToolbar">
              <v-btn variant="text" @click="createHandler()">{{ lang('save') }}</v-btn>
            </slot>
          </v-toolbar-items>
        </v-toolbar>
        <v-card-text>
          <slot name="createContent" />
          <activity-overlay v-model="activity.isCreating" />
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-dialog
      v-model="dialog.update"
      fullscreen
      scrollable
      :scrim="false"
      transition="dialog-bottom-transition"
      @update:model-value="onUpdateDialogChange"
    >
      <v-card v-if="dialog.update" class="dialog-update-card">
        <v-toolbar color="primary" style="flex: 0 0 auto">
          <v-btn class="close-button" icon="$close" @click="cancelUpdate" />
          <v-toolbar-title>{{ meta.name }}</v-toolbar-title>
          <v-spacer />
          <v-toolbar-items>
            <slot name="updateToolbar">
              <v-btn class="save-button" variant="text" @click="updateHandler()">{{ lang('save') }}</v-btn>
            </slot>
          </v-toolbar-items>
        </v-toolbar>
        <v-card-text>
          <slot name="updateContent" />
          <activity-overlay v-model="activity.isUpdating" />
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.active" :color="snackbar.color" :timeout="2000">
      {{ snackbar.text }}
      <template #actions>
        <v-btn variant="text" @click="snackbar.active = false">{{ lang('close') }}</v-btn>
      </template>
    </v-snackbar>

    <v-fab-transition>
      <div v-if="speedDialNotEmpty" class="vuetify-resource__speed-dial">
      <v-speed-dial
        v-if="speedDialNotEmpty"
        v-model="fab"
        :location="speedDialLocation"
        open-on-hover
        transition="slide-y-reverse-transition"
      >
        <template #activator="{ props: activatorProps }">
          <v-btn
            v-bind="activatorProps"
            class="vuetify-resource__speed-dial-activator"
            color="accent"
            :icon="fab ? '$close' : '$menu'"
          />
        </template>

        <v-btn
          v-if="canUpdateResources(selected) && selected.length === 1"
          key="edit"
          v-tooltip:left="lang('update')"
          class="edit-button"
          :color="speedDialColors.edit"
          :icon="crudIcons.edit"
          size="small"
          @click="openUpdateHandler()"
        />
        <v-btn
          v-if="canAdd === true"
          key="create"
          v-tooltip:left="lang('create')"
          class="add-button"
          :color="speedDialColors.create"
          :icon="crudIcons.create"
          size="small"
          @click="openCreateHandler()"
        />
        <v-btn
          v-if="canDeleteResources(selected) && selected.length >= 1"
          key="delete"
          v-tooltip:left="lang('delete')"
          class="delete-button"
          :color="speedDialColors.delete"
          :icon="crudIcons.delete"
          size="small"
          @click="showDeleteConfirmation()"
        />
        <slot :resources="selected" name="speedDialAfter" />
      </v-speed-dial>
      </div>
    </v-fab-transition>

    <v-row v-if="canSearch" class="ma-0" no-gutters>
      <v-col class="mb-3" cols="10" sm="4">
        <v-text-field
          v-model="search"
          :append-inner-icon="searchIcon"
          hide-details
          :label="lang('search')"
          variant="underlined"
        />
      </v-col>
      <v-col class="mb-3" cols="2" sm="8">
        <slot name="afterSearchBar" />
      </v-col>
    </v-row>

    <v-data-table-server
      v-model:items-per-page="itemsPerPage"
      v-model:page="page"
      v-model:sort-by="sortBy"
      class="elevation-1"
      :class="{ 'has-checkboxes': useCheckboxes }"
      :headers="headers"
      :items="items"
      :items-length="totalItems"
      :items-per-page-options="rowsPerPageItems"
      :items-per-page-text="itemsPerPageText"
      :item-value="resourceKeyName"
      :loading="loading"
      :loading-text="lang('loading')"
      :mobile="false"
      :model-value="selectedKeys"
      :no-data-text="lang('no-data')"
      :page-text="`${lang('from')} {0} ${lang('till')} {1} ${lang('of')} {2}`"
      :show-select="useCheckboxes"
      v-bind="tableAttrs"
      @update:model-value="onTableSelectionChange"
      @update:options="getDataHandler()"
    >
      <template #item="{ item, internalItem, isSelected, toggleSelect }">
        <tr
          :class="['v-data-table__tr', item.itemClass]"
          @click="handleRowClick(item[resourceKeyName])"
        >
          <td v-if="useCheckboxes" class="v-data-table__td">
            <v-checkbox-btn
              color="primary"
              density="compact"
              :model-value="isSelected(internalItem)"
              @click.stop="toggleSelect(internalItem)"
            />
          </td>
          <td v-for="headerItem in tableContent" :key="headerItem.value" class="v-data-table__td">
            <component
              :is="getColumnType(headerItem.columnType)"
              :content="formatValue(headerItem, item[headerItem.value])"
              :item="item"
              :table-column="headerItem"
            />
          </td>
          <td class="v-data-table__td crud-actions text-right">
            <v-tooltip v-if="canUpdate" location="left">
              <template #activator="{ props: tooltipProps }">
                <v-btn
                  v-bind="tooltipProps"
                  class="edit-button"
                  :color="crudColors.edit"
                  :disabled="!canUpdateResources([item])"
                  icon
                  variant="text"
                  @click.stop="openUpdateHandler(item[resourceKeyName])"
                >
                  <v-icon :size="crudIconSize">{{ crudIcons.edit }}</v-icon>
                </v-btn>
              </template>
              <span>{{ lang('update') }}</span>
            </v-tooltip>
            <v-tooltip v-if="canDelete" location="left">
              <template #activator="{ props: tooltipProps }">
                <v-btn
                  v-bind="tooltipProps"
                  class="delete-button"
                  :color="crudColors.delete"
                  :disabled="!canDeleteResources([item])"
                  icon
                  variant="text"
                  @click.stop="showDeleteConfirmation([item[resourceKeyName]])"
                >
                  <v-icon :size="crudIconSize">{{ crudIcons.delete }}</v-icon>
                </v-btn>
              </template>
              <span>{{ lang('delete') }}</span>
            </v-tooltip>

            <slot :resource="item" name="crudActionsAfter" />
          </td>
        </tr>
      </template>
      <template v-for="name in passThroughSlots" #[name]="slotData">
        <slot :name="name" v-bind="slotData || {}" />
      </template>
    </v-data-table-server>
    <delete-confirmation ref="deleteConfirmation" :callback="deleteHandler" :texts="texts" />
  </div>
</template>

<script>
import ActivityOverlay from './components/ActivityOverlay.vue';
import Text from './columnTypes/Text.vue';
import Checkbox from './columnTypes/Checkbox.vue';
import DeleteConfirmation from './components/DeleteConfirmation.vue';
import Language from './mixins/Language.js';
import { getOptions } from './options.js';
import {
  VBtn,
  VCard,
  VCardText,
  VCheckboxBtn,
  VCol,
  VDataTableServer,
  VDialog,
  VIcon,
  VRow,
  VSnackbar,
  VSpacer,
  VSpeedDial,
  VTextField,
  VToolbar,
  VToolbarItems,
  VToolbarTitle,
  VTooltip,
} from 'vuetify/components';
import { VFabTransition } from 'vuetify/components/transitions';
import { Tooltip } from 'vuetify/directives';

/**
 * Slots which are handled by this component itself and must not be passed to the data table.
 */
const OWN_SLOTS = [
  'createToolbar',
  'createContent',
  'updateToolbar',
  'updateContent',
  'speedDialAfter',
  'crudActionsAfter',
  'afterSearchBar',
  'item',
];

const SPEED_DIAL_LOCATIONS = {
  left: 'left center',
  right: 'right center',
  top: 'top center',
  bottom: 'bottom center',
};

export default {
  name: 'VuetifyResource',
  components: {
    DeleteConfirmation,
    ActivityOverlay,
    VBtn,
    VCard,
    VCardText,
    VCheckboxBtn,
    VCol,
    VDataTableServer,
    VDialog,
    VFabTransition,
    VIcon,
    VRow,
    VSnackbar,
    VSpacer,
    VSpeedDial,
    VTextField,
    VToolbar,
    VToolbarItems,
    VToolbarTitle,
    VTooltip,
  },
  directives: { Tooltip },
  mixins: [Language],
  inheritAttrs: false,
  props: {
    /**
     * getDataCallBack
     *
     * @param pagination { page, itemsPerPage, sortBy: string[], sortDesc: boolean[] }
     * @param search
     * @return promise with resolving items and total for the table
     */
    getDataCallback: {
      required: true,
      type: Function,
    },

    /**
     * getItemCallback
     *
     * get the data of a single resource by the key (key is the id by default)
     *
     * @param key
     * @return promise with resolving the data of an resource
     */
    getItemCallback: {
      required: false,
      type: Function,
    },

    /**
     * beforeCreateCallback
     * the callback which is called before opening the create form
     */
    beforeCreateCallback: {
      required: false,
      type: Function,
    },

    /**
     * createCallBack
     * the callback which is called when the create form is saved
     *
     * @return promise
     */
    createCallback: {
      required: false,
      type: Function,
    },

    /**
     * beforeUpdateCallback
     * the callback which is called before the update dialog is opened
     */
    beforeUpdateCallback: {
      required: false,
      type: Function,
    },

    /**
     * updateCallback
     * the callback which is called when the update form is saved
     *
     * @return promise
     */
    updateCallback: {
      required: false,
      type: Function,
    },

    /**
     * deleteCallback
     * the callback which is called when the delete action is called
     *
     * @return promise
     */
    deleteCallback: {
      required: false,
      type: Function,
    },

    /**
     * useResourceKeyInUrl
     * Do you want the resource key (by default the resource's id) in the hash in the url?
     */
    useResourceKeyInUrl: {
      required: false,
      type: Boolean,
      default: true,
    },

    /**
     * resourceKeyName
     * What is the name of the resource key? (default: id)
     */
    resourceKeyName: {
      required: false,
      type: String,
      default: 'id',
    },

    /**
     * shouldGetItemByCallback
     * find items by a callback (true) or from the items array (false)
     */
    shouldGetItemByCallback: {
      required: false,
      type: Boolean,
      default: true,
    },

    /**
     * @param array with object(s) for each column in the table
     *              {
     *                  text:       string              the text which is presented above the column
     *                  align:      string              left, center, right (or start, end)
     *                  sortable:   boolean
     *                  value:      string
     *                  width:      string|number
     *                  columnType: object/component or string
     *                  formatter:  function
     *                  tooltip:    string              key of the item which is shown in a tooltip
     *              }
     */
    tableContent: {
      required: true,
      type: Array,
    },
    canUpdate: {
      required: false,
      type: Boolean,
      default: true,
    },
    canUpdateResourceKey: {
      required: false,
      type: String,
      default: '',
    },
    canAdd: {
      required: false,
      type: Boolean,
      default: true,
    },
    canDelete: {
      required: false,
      type: Boolean,
      default: true,
    },
    canDeleteResourceKey: {
      required: false,
      type: String,
      default: '',
    },
    canSearch: {
      required: false,
      type: Boolean,
      default: false,
    },
    useCheckboxes: {
      required: false,
      type: Boolean,
      default: true,
    },
    showSpeedDial: {
      required: false,
      type: Boolean,
      default: true,
    },
    speedDialDirection: {
      required: false,
      type: String,
      default: 'left',
    },
    searchQuery: {
      type: String,
      default: undefined,
    },

    /**
     * texts
     *
     * @return Object with the texts you want to overrule, see src/texts.js
     */
    texts: {
      required: false,
      type: Object,
      default: undefined,
    },

    meta: {
      required: false,
      type: Object,
      default: () => ({
        name: 'Resource',
        namePlural: 'Resources',
      }),
    },

    /**
     * rowsPerPageItems
     * The rows per page option selection
     */
    rowsPerPageItems: {
      required: false,
      type: Array,
      default: () => [10, 25, 100],
    },

    /**
     * rowsPerPage
     * The number of rows
     */
    rowsPerPage: {
      required: false,
      type: Number,
      default: 10,
    },
    defaultSortBy: {
      required: false,
      type: String,
      default: undefined,
    },
    defaultSortDesc: {
      required: false,
      type: Boolean,
      default: false,
    },
    modelValue: {
      type: Array,
      default: undefined,
    },
  },
  emits: ['update:modelValue', 'selected', 'row-click'],
  data() {
    return {
      fab: false,
      search: this.searchQuery || '',
      totalItems: 0,
      items: [],
      loading: true,
      page: 1,
      itemsPerPage: this.rowsPerPage || 10,
      sortBy: this.defaultSortBy ? [{ key: this.defaultSortBy, order: this.defaultSortDesc ? 'desc' : 'asc' }] : [],
      selected: [],
      dialog: {
        create: false,
        update: false,
      },
      snackbar: {
        text: '',
        active: false,
        color: 'success',
      },
      activity: {
        isUpdating: false,
        isDeleting: false,
        isCreating: false,
      },
      lastOpenedHash: null,
      lastRequestKey: null,
    };
  },
  computed: {
    resourceHtmlClass() {
      return [
        'vuetify-resource',
        {
          'with-search': this.canSearch,
          'row-click': this.hasClickableRows,
        },
        this.$attrs.class,
      ];
    },
    tableAttrs() {
      // eslint-disable-next-line no-unused-vars
      const { class: _class, style: _style, ...attrs } = this.$attrs;
      return attrs;
    },
    selectedKeys() {
      return this.selected.map((item) => item[this.resourceKeyName]);
    },
    passThroughSlots() {
      return Object.keys(this.$slots).filter((name) => !OWN_SLOTS.includes(name));
    },
    headers() {
      const alignments = { left: 'start', right: 'end' };
      const headers = this.tableContent.map(({ text, value, align, sortable, width, ...rest }) => ({
        title: text ?? rest.title ?? '',
        key: value ?? rest.key,
        align: alignments[align] || align,
        sortable: sortable ?? true,
        width,
      }));
      headers.push({
        title: '',
        key: 'crud-actions',
        sortable: false,
        headerProps: { class: 'crud-actions' },
      });
      return headers;
    },
    /**
     * The pagination object in the format of version 2, so existing getDataCallbacks keep working.
     */
    pagination() {
      return {
        page: this.page,
        itemsPerPage: this.itemsPerPage,
        sortBy: this.sortBy.map(({ key }) => key),
        sortDesc: this.sortBy.map(({ order }) => order === 'desc'),
      };
    },
    speedDialNotEmpty() {
      if (!this.showSpeedDial) {
        return false;
      }

      if (this.canAdd || this.canUpdate || this.canDelete) {
        return true;
      }

      return typeof this.$slots.speedDialAfter !== 'undefined';
    },
    speedDialLocation() {
      return SPEED_DIAL_LOCATIONS[this.speedDialDirection] || this.speedDialDirection;
    },
    colors() {
      const { edit, create, drop, default: base } = getOptions().style;

      return {
        edit: edit.color || 'green',
        delete: drop.color || 'red',
        create: create.color || 'indigo',
        default: base && base.color != null ? base.color : null,
        onlyCrudActions: base && !base.onlySpeedDial,
        onlySpeedDial: base && !base.onlyCrudActions,
      };
    },
    crudColors() {
      const useDefault = this.colors.onlyCrudActions && this.colors.default;
      return {
        edit: useDefault ? this.colors.default : this.colors.edit,
        delete: useDefault ? this.colors.default : this.colors.delete,
        create: useDefault ? this.colors.default : this.colors.create,
      };
    },
    speedDialColors() {
      const useDefault = this.colors.onlySpeedDial && this.colors.default;
      return {
        edit: useDefault ? this.colors.default : this.colors.edit,
        delete: useDefault ? this.colors.default : this.colors.delete,
        create: useDefault ? this.colors.default : this.colors.create,
      };
    },
    crudIcons() {
      const { style } = getOptions();
      return {
        edit: style.edit.icon || '$edit',
        delete: style.drop.icon || '$delete',
        create: style.create.icon || '$plus',
      };
    },
    searchIcon() {
      return getOptions().style.search.icon || '$search';
    },
    crudIconSize() {
      const base = getOptions().style.default;
      return base ? base.size : undefined;
    },
    itemsPerPageText() {
      return this.texts?.['rows-per-page-text'] ?? '$vuetify.dataFooter.itemsPerPageText';
    },
    hasClickableRows() {
      // row-click is a declared event, so its listener is not part of $attrs
      return typeof this.$.vnode.props?.onRowClick !== 'undefined';
    },
  },
  watch: {
    selected: {
      handler() {
        this.$emit('selected', this.selected);
      },
      deep: true,
    },
    '$route.hash'() {
      this.handleUrlChange();
    },
    search() {
      clearTimeout(this.searchTimeout);
      this.searchTimeout = setTimeout(() => {
        this.page = 1;
        this.getDataHandler();
      }, 400);
    },
    searchQuery() {
      this.search = this.searchQuery;
    },
  },
  beforeUnmount() {
    clearTimeout(this.searchTimeout);
  },
  methods: {
    /**
     * getDataHandler
     * calls the getDataCallback which is supposed to load all the items for the table
     * this callback needs to return a promise with resolving items and total
     *
     * @param force also load when the pagination and search didn't change since the last request
     */
    getDataHandler(force = false) {
      const requestKey = JSON.stringify([this.pagination, this.search]);
      if (!force && requestKey === this.lastRequestKey) {
        return;
      }
      this.lastRequestKey = requestKey;
      this.loading = true;
      return this.getDataCallback(this.pagination, this.search)
        .then((data) => {
          if (requestKey !== this.lastRequestKey) {
            // a newer request has been started in the meantime
            return;
          }
          this.clearSelected();
          this.items = data.items;
          this.totalItems = data.total;
          this.loading = false;
          this.handleUrlChange();
        })
        .catch(() => {
          this.loading = false;
          this.lastRequestKey = null;
          this.showSnackbar(this.lang('snackbar-get-error'), 'error');
        });
    },

    /**
     * openCreateHandler
     * opens the create dialog and calls the beforeCreateCallback
     */
    openCreateHandler() {
      this.beforeCreateCallback?.(this.selected);
      this.dialog.create = true;
    },

    /**
     * createHandler
     * Handles the save/create action calls the createCallback and handles the promise
     */
    createHandler() {
      if (this.activity.isCreating) {
        return;
      }
      this.activity.isCreating = true;
      this.createCallback()
        .then(() => {
          this.activity.isCreating = false;
          this.dialog.create = false;
          this.showSnackbar(this.lang('snackbar-saved'));
          this.getDataHandler(true);
        })
        .catch(() => {
          this.activity.isCreating = false;
          this.showSnackbar(this.lang('snackbar-save-error'), 'error');
        });
    },

    /**
     * openUpdateHandler
     * opens the update dialog and calls the beforeUpdateCallback
     */
    openUpdateHandler(resourceKey) {
      if (typeof resourceKey === 'undefined') {
        resourceKey = this.selected[0][this.resourceKeyName];
      }
      this.setIdentificationKey(resourceKey);
      this.getItemByIdentificationKey(resourceKey, (item) => {
        if (item === false) {
          this.showSnackbar(this.lang('snackbar-get-error'), 'error');
          return;
        }
        this.lastOpenedHash = String(resourceKey);
        this.selected = [item];
        this.onSelectedChange();
        // deep clone so selected won't be changed by the form
        this.beforeUpdateCallback?.([JSON.parse(JSON.stringify(item))]);
        this.dialog.update = true;
      });
    },

    /**
     * updateHandler
     * Handles the save/update action calls the updateCallback and handles the promise
     */
    updateHandler() {
      if (this.activity.isUpdating) {
        return;
      }
      this.activity.isUpdating = true;
      this.updateCallback(this.selected)
        .then(() => {
          this.activity.isUpdating = false;
          this.dialog.update = false;
          this.clearIdentificationKey();
          this.showSnackbar(this.lang('snackbar-saved'));
          this.getDataHandler(true);
        })
        .catch(() => {
          this.activity.isUpdating = false;
          this.showSnackbar(this.lang('snackbar-save-error'), 'error');
        });
    },

    showDeleteConfirmation(ids) {
      if (typeof ids === 'undefined') {
        ids = this.selected.map((item) => item[this.resourceKeyName]);
      }
      this.$refs.deleteConfirmation.open(ids);
    },

    /**
     * deleteHandler
     * Handles the delete action and calls the deleteCallback and handles the promise
     */
    deleteHandler(ids) {
      if (this.activity.isDeleting) {
        return;
      }
      this.activity.isDeleting = true;
      this.deleteCallback(ids)
        .then(() => {
          this.activity.isDeleting = false;
          this.showSnackbar(this.lang('snackbar-deleted'));
          this.getDataHandler(true);
        })
        .catch(() => {
          this.activity.isDeleting = false;
          this.showSnackbar(this.lang('snackbar-delete-error'), 'error');
        });
    },

    /**
     * showSnackbar
     * an easy way to influence the snackbar
     */
    showSnackbar(content, color = 'success') {
      this.snackbar.text = content;
      this.snackbar.active = true;
      this.snackbar.color = color;
    },

    /**
     * clearSelected
     * clear everything that is selected
     */
    clearSelected() {
      this.selected = [];
      this.onSelectedChange();
    },

    /**
     * Put the identification key in the hash of the url
     */
    setIdentificationKey(key) {
      if (this.useResourceKeyInUrl) {
        this.setHash(`#${key}`);
      }
    },

    clearIdentificationKey() {
      this.lastOpenedHash = null;
      if (this.useResourceKeyInUrl && this.getIdentificationKey() !== '') {
        this.setHash('');
      }
    },

    setHash(hash) {
      if (this.$router && this.$route) {
        this.$router.push({ path: this.$route.path, query: this.$route.query, hash });
        return;
      }
      if (hash) {
        window.location.hash = hash;
      } else {
        history.pushState(history.state, '', window.location.pathname + window.location.search);
      }
    },

    /**
     * Get the identification key from the hash of the url
     */
    getIdentificationKey() {
      return window.location.hash.substring(1);
    },

    /**
     * getItemByIdentificationKey
     *
     * call the getItemFromCallbackByIdentificationKey method or the getItemFromItemsByIdentificationKey method
     * the choice is made by the boolean property: shouldGetItemByCallback
     */
    getItemByIdentificationKey(key, callback) {
      if (this.shouldGetItemByCallback) {
        this.getItemFromCallbackByIdentificationKey(key, callback);
      } else {
        this.getItemFromItemsByIdentificationKey(key, callback);
      }
    },

    getItemFromCallbackByIdentificationKey(key, callback) {
      this.getItemCallback(key)
        .then((data) => callback(data.item))
        .catch((e) => {
          console.error(e);
          callback(false);
        });
    },

    getItemFromItemsByIdentificationKey(key, callback) {
      const item = this.items.find((item) => String(item[this.resourceKeyName]) === String(key));
      callback(item || false);
    },

    /**
     * handleUrlChange
     * When there is an identification key in the url, get the item and open the update dialog
     */
    handleUrlChange() {
      const key = this.getIdentificationKey();
      if (!this.useResourceKeyInUrl || key === '' || this.lastOpenedHash === key) {
        return;
      }
      this.lastOpenedHash = key;
      this.getItemByIdentificationKey(key, (item) => {
        if (item === false) {
          this.lastOpenedHash = null;
          this.showSnackbar(this.lang('item-not-found'), 'error');
          return;
        }
        this.selected = [item];
        this.onSelectedChange();
        this.beforeUpdateCallback?.([JSON.parse(JSON.stringify(item))]);
        this.dialog.update = true;
      });
    },

    getColumnType(columnType) {
      if (typeof columnType === 'object' || typeof columnType === 'function') {
        return columnType;
      }
      if (typeof columnType === 'string' && columnType.toLowerCase() === 'checkbox') {
        return Checkbox;
      }
      return Text;
    },

    /**
     * The data table works with the resource keys, the selection of this component with the items
     */
    onTableSelectionChange(keys) {
      this.selected = keys
        .map(
          (key) =>
            this.items.find((item) => item[this.resourceKeyName] === key) ||
            this.selected.find((item) => item[this.resourceKeyName] === key)
        )
        .filter(Boolean);
      this.onSelectedChange();
    },

    /**
     * When the selection changes, emit the v-model
     */
    onSelectedChange() {
      this.$emit('update:modelValue', this.selected);
    },

    canDeleteResources(selected) {
      if (this.canDeleteResourceKey === '') {
        return this.canDelete;
      }
      return this.canDelete && !selected.some((resource) => resource[this.canDeleteResourceKey] === false);
    },

    canUpdateResources(selected) {
      if (this.canUpdateResourceKey === '') {
        return this.canUpdate;
      }
      return this.canUpdate && !selected.some((resource) => resource[this.canUpdateResourceKey] === false);
    },

    cancelUpdate() {
      this.dialog.update = false;
      this.clearIdentificationKey();
    },

    onUpdateDialogChange(isOpen) {
      if (!isOpen) {
        this.clearIdentificationKey();
      }
    },

    handleRowClick(resourceKey) {
      this.$emit('row-click', resourceKey);
    },

    formatValue(headerItem, value) {
      if (typeof headerItem.formatter !== 'undefined') {
        return headerItem.formatter(value);
      }
      return value;
    },

    reload() {
      this.page = 1;
      return this.getDataHandler(true);
    },
  },
};
</script>

<style>
.vuetify-resource {
  position: relative;
}

.vuetify-resource .vuetify-resource__speed-dial-activator {
  position: absolute;
  right: 5px;
  top: -35px;
  z-index: 2;
}

.vuetify-resource.with-search .vuetify-resource__speed-dial-activator {
  right: 5px;
  top: 15px;
}

.vuetify-resource .has-checkboxes th:first-child {
  width: 40px;
}

/* The Vuetify 2 look of the table, so existing apps look the same after upgrading */
.vuetify-resource .v-table > .v-table__wrapper > table > thead > tr > th {
  color: rgba(var(--v-theme-on-surface), 0.6);
  font-size: 0.75rem;
  font-weight: 700;
  height: 48px;
}

.vuetify-resource .v-table > .v-table__wrapper > table > tbody > tr > td {
  height: 48px;
}

.vuetify-resource .type-checkbox .v-icon {
  color: rgba(var(--v-theme-on-surface), 0.54);
}

.vuetify-resource.row-click tbody tr {
  cursor: pointer;
}

@media only screen and (max-width: 599px) {
  .vuetify-resource.with-search .vuetify-resource__speed-dial-activator {
    top: 65px;
  }

  .vuetify-resource .vuetify-resource__speed-dial-activator {
    right: 0;
  }

  .vuetify-resource th,
  .vuetify-resource td {
    display: none;
  }

  .vuetify-resource th:first-child,
  .vuetify-resource .has-checkboxes th:nth-child(2),
  .vuetify-resource th.crud-actions,
  .vuetify-resource td:first-child,
  .vuetify-resource .has-checkboxes td:nth-child(2),
  .vuetify-resource td.crud-actions {
    display: table-cell;
  }

  .vuetify-resource .v-data-table-footer__items-per-page {
    display: none;
  }
}
</style>

<template>
  <v-app>
    <v-main>
      <v-container>
        <h1 class="text-h4 my-6">vuetify-resource playground</h1>
        <vuetify-resource
          v-model="selected"
          :before-create-callback="() => (form = { name: '' })"
          :before-update-callback="([item]) => (form = item)"
          can-search
          :create-callback="create"
          :delete-callback="remove"
          default-sort-by="name"
          :get-data-callback="getData"
          :get-item-callback="getItem"
          :meta="{ name: 'Product', namePlural: 'Products' }"
          :table-content="tableContent"
          :update-callback="update"
          @row-click="(id) => (lastClicked = id)"
        >
          <template #createContent>
            <v-text-field v-model="form.name" label="Name" />
          </template>
          <template #updateContent>
            <v-text-field v-model="form.name" label="Name" />
          </template>
          <template #crudActionsAfter="{ resource }">
            <v-btn icon="mdi-eye" size="small" variant="text" @click.stop="lastClicked = `view ${resource.id}`" />
          </template>
        </vuetify-resource>
        <p class="mt-4">Selected: {{ selected.map((s) => s.id) }} — last clicked: {{ lastClicked }}</p>
      </v-container>
    </v-main>
  </v-app>
</template>

<script>
import VuetifyResource from '../src/index.js';

let data = Array.from({ length: 37 }, (_, i) => ({ id: i + 1, name: `Product ${i + 1}`, active: i % 3 === 0 }));

export default {
  components: { VuetifyResource },
  data: () => ({
    selected: [],
    form: {},
    lastClicked: null,
    tableContent: [
      { text: 'ID', value: 'id', align: 'left', width: 80 },
      { text: 'Name', value: 'name', tooltip: 'name' },
      { text: 'Active', value: 'active', columnType: 'checkbox', sortable: false },
    ],
  }),
  computed: {
    data: () => data,
  },
  methods: {
    getData({ page, itemsPerPage, sortBy, sortDesc }, search) {
      let rows = data.filter((i) => i.name.toLowerCase().includes((search || '').toLowerCase()));
      if (sortBy[0]) {
        rows = [...rows].sort((a, b) => (a[sortBy[0]] > b[sortBy[0]] ? 1 : -1) * (sortDesc[0] ? -1 : 1));
      }
      return Promise.resolve({ items: rows.slice((page - 1) * itemsPerPage, page * itemsPerPage), total: rows.length });
    },
    getItem(id) {
      return Promise.resolve({ item: data.find((i) => i.id === Number(id)) });
    },
    create() {
      data.push({ id: data.length + 1, name: this.form.name, active: false });
      return Promise.resolve();
    },
    update() {
      data = data.map((i) => (i.id === this.form.id ? { ...this.form } : i));
      return Promise.resolve();
    },
    remove(ids) {
      data = data.filter((i) => !ids.includes(i.id));
      return Promise.resolve();
    },
  },
};
</script>

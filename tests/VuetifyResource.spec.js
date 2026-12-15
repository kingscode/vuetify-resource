import { describe, expect, it, vi, beforeEach } from 'vitest';
import { flushPromises, mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';
import { createVuetify } from 'vuetify';
import VuetifyResource, { setOptions } from '../src/index.js';

const vuetify = createVuetify();

const items = [
  { id: 1, name: 'First', active: true },
  { id: 2, name: 'Second', active: false },
];

const tableContent = [
  { text: 'Name', value: 'name', align: 'left' },
  { text: 'Active', value: 'active', columnType: 'checkbox', sortable: false },
];

function mountResource(props = {}, attrs = {}, slots = {}) {
  const getDataCallback = props.getDataCallback ?? vi.fn(() => Promise.resolve({ items, total: 42 }));
  const wrapper = mount(VuetifyResource, {
    props: { tableContent, getDataCallback, useResourceKeyInUrl: false, ...props },
    attrs,
    slots,
    global: { plugins: [vuetify] },
    attachTo: document.body,
  });
  return { wrapper, getDataCallback };
}

describe('VuetifyResource', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    setOptions({ style: {} });
  });

  it('exposes the version 2 options api', () => {
    expect(typeof VuetifyResource.use).toBe('function');
  });

  it('loads the data once with a version 2 compatible pagination object', async () => {
    const { wrapper, getDataCallback } = mountResource({ defaultSortBy: 'name', defaultSortDesc: true, rowsPerPage: 25 });
    await flushPromises();

    expect(getDataCallback).toHaveBeenCalledTimes(1);
    expect(getDataCallback).toHaveBeenCalledWith(
      { page: 1, itemsPerPage: 25, sortBy: ['name'], sortDesc: [true] },
      ''
    );
    expect(wrapper.text()).toContain('First');
    expect(wrapper.text()).toContain('Second');
    expect(wrapper.text()).toContain('from 1 till 25 of 42');
  });

  it('renders headers from text/value and adds the crud actions column', async () => {
    const { wrapper } = mountResource();
    await flushPromises();
    const headers = wrapper.findAll('thead th').map((th) => th.text());
    expect(headers).toContain('Name');
    expect(headers).toContain('Active');
    expect(wrapper.find('thead th.crud-actions').exists()).toBe(true);
  });

  it('uses custom column types and formatters', async () => {
    const Upper = defineComponent({
      props: ['content', 'item', 'tableColumn'],
      setup: (props) => () => h('b', { class: 'upper' }, `${props.content}-${props.tableColumn.value}`),
    });
    const { wrapper } = mountResource({
      tableContent: [{ text: 'Name', value: 'name', columnType: Upper, formatter: (v) => v.toUpperCase() }],
    });
    await flushPromises();
    expect(wrapper.findAll('.upper').map((e) => e.text())).toEqual(['FIRST-name', 'SECOND-name']);
  });

  it('emits row-click with the resource key and marks rows clickable', async () => {
    const onRowClick = vi.fn();
    const { wrapper } = mountResource({}, { onRowClick });
    await flushPromises();
    expect(wrapper.classes()).toContain('row-click');
    await wrapper.findAll('tbody tr')[1].trigger('click');
    expect(onRowClick).toHaveBeenCalledWith(2);
  });

  it('emits the selected items as v-model', async () => {
    const { wrapper } = mountResource();
    await flushPromises();
    await wrapper.findAll('tbody tr')[0].find('input[type="checkbox"]').trigger('click');
    const emitted = wrapper.emitted('update:modelValue');
    expect(emitted.at(-1)[0]).toEqual([items[0]]);
  });

  it('deletes after confirmation and reloads', async () => {
    const deleteCallback = vi.fn(() => Promise.resolve());
    const { wrapper, getDataCallback } = mountResource({ deleteCallback });
    await flushPromises();

    await wrapper.findAll('tbody tr')[0].find('.delete-button').trigger('click');
    await flushPromises();
    document.querySelector('.confirm-delete-button').click();
    await flushPromises();

    expect(deleteCallback).toHaveBeenCalledWith([1]);
    expect(getDataCallback).toHaveBeenCalledTimes(2);
    expect(document.body.textContent).toContain("It's successfully deleted!");
  });

  it('opens the update dialog with a copy of the item and saves it', async () => {
    const beforeUpdateCallback = vi.fn();
    const updateCallback = vi.fn(() => Promise.resolve());
    const getItemCallback = vi.fn((id) => Promise.resolve({ item: items.find((i) => i.id === id) }));
    const { wrapper } = mountResource(
      { beforeUpdateCallback, updateCallback, getItemCallback },
      {},
      { updateContent: () => h('div', { class: 'my-form' }, 'form') }
    );
    await flushPromises();

    await wrapper.findAll('tbody tr')[1].find('.edit-button').trigger('click');
    await flushPromises();

    expect(getItemCallback).toHaveBeenCalledWith(2);
    expect(beforeUpdateCallback).toHaveBeenCalledWith([{ ...items[1] }]);
    expect(beforeUpdateCallback.mock.calls[0][0][0]).not.toBe(items[1]);
    expect(document.querySelector('.my-form')).not.toBeNull();

    document.querySelector('.save-button').click();
    await flushPromises();
    expect(updateCallback).toHaveBeenCalledWith([items[1]]);
    expect(document.body.textContent).toContain("It's successfully saved!");
  });

  it('shows an error when loading fails and can retry with reload', async () => {
    const getDataCallback = vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue({ items, total: 2 });
    const { wrapper } = mountResource({ getDataCallback, texts: { 'snackbar-get-error': 'Mislukt' } });
    await flushPromises();
    expect(document.body.textContent).toContain('Mislukt');

    await wrapper.vm.reload();
    await flushPromises();
    expect(getDataCallback).toHaveBeenCalledTimes(2);
    expect(wrapper.text()).toContain('First');
  });

  it('passes other slots and attributes to the data table', async () => {
    const { wrapper } = mountResource(
      { getDataCallback: () => Promise.resolve({ items: [], total: 0 }) },
      { class: 'my-resource' },
      { 'no-data': () => 'Niets hier' }
    );
    await flushPromises();
    expect(wrapper.classes()).toContain('my-resource');
    expect(wrapper.text()).toContain('Niets hier');
  });

  it('uses the global style options', async () => {
    setOptions({ style: { default: { color: '#222222', size: 18, onlyCrudActions: true } } });
    const { wrapper } = mountResource();
    await flushPromises();
    expect(wrapper.vm.crudColors.edit).toBe('#222222');
    expect(wrapper.vm.speedDialColors.edit).toBe('green');
  });
});

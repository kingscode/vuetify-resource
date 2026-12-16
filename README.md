# Vuetify resource

An easy way to create a resource or crud list with the vuetify data table.
With default a create, update and delete dialogs/actions and potential your own actions.
it can be used in CMS driven by vue/vuetify

| version | vue | vuetify |
|---------|-----|---------|
| 3.x     | 3.5+ | 3.8+ / 4.x |
| 2.x     | 2.7 | 2.x |

## Project Install

``` bash
npm install @kingscode/vuetify-resource
```

``` js
import VuetifyResource from '@kingscode/vuetify-resource';
```

The component imports the Vuetify components it uses itself, so it also works when Vuetify is installed with
tree shaking. The styles are included in the JavaScript bundle.

## Upgrading from 2.x

The props, slots, callbacks and the `VuetifyResource.use()` options are the same. The `getDataCallback` still
receives `{ page, itemsPerPage, sortBy: string[], sortDesc: boolean[] }`. What changed:

- `v-model` uses `modelValue` / `update:modelValue` (Vue 3). The `input` event is gone, `selected` still exists.
- `tableContent` keeps using `text` and `value`; they are converted to the Vuetify 3+ `title` and `key`.
  `align: 'left'` / `'right'` are converted to `start` / `end`.
- Other slots and attributes are passed to `v-data-table-server`, so they follow the Vuetify 3+ API, for example
  `#expanded-row="{ item, columns }"` instead of `#expanded-item`, and `v-model:expanded` contains the resource
  keys (`id` by default).
- Icons use the Vuetify 3+ aliases: `$close`, `$menu`, `$edit`, `$delete`, `$checkboxOn` and `$plus` for create.
  The search field uses `$search`, which is not a default alias: add it to your icon aliases or set
  `style.search.icon`.
- `texts` has a new key `item-not-found` (shown when the resource of the url hash can't be found).
- When vue-router is installed, the resource key in the url hash is set with the router.

## Global styling
A global option for styling the crudaction and speeddial buttons. 
When you import the VuetifyResource, you can set the style-options.
These are the options you can use as **default**:
- `color`, change color of button
- `size`, change only the size of the crudactions
- `onlyCrudActions`, set default styling for all crudactions
- `onlySpeedDial`, set default styling for all speeddial actions

The styling will default applies for crudactions and speeddials.

Example for changing styling of crudactions only:
```
VuetifyResource.use({
  style: {
    default: {
      color: '#222222',
      size: 18,
      onlyCrudActions: true,
    },
  },
});
```

You could also use property settings for changing the buttons individually. 
These are the options you can use as **individually**:
- `color`;
- `icon`.

Example for changing only the styling of the create-button (`edit`, `delete`, `create` and `search` accept an
`icon`):
```
VuetifyResource.use({
  style: {
    create: {
      color: '#1C87DB',
      icon: 'fa-calendar-plus',
    },
  },
});
```

## Slots

- createToolbar (you can add something before the save button, like other buttons, or an titlte)
- createContent (what's inside the create modal(your form))
- updateToolbar (you can add something before the save button, like other buttons, or an titlte)
- updateContent (what's inside the update modal(your form))
- speedDialAfter (you can add something after the default speed dail buttons create, update and delete.)
- crudActionsAfter (add an own crud action with a prop: `resource` which is the selected item)

example for crudActionsAfter slot:
```
<template #crudActionsAfter="{ resource }">
  <v-btn
    v-tooltip:left="'view documents'"
    color="blue"
    icon="fa-archive"
    variant="text"
    @click.stop="viewDocuments(resource.id)"
  />
</template>
```
## Props
```
/**
 * getDataCallBack
 *
 *
 * @param pagination
 * @return promise with resolving items and total for the table
 */
```

```

/**
 * getItemCallback
 *
 * get the data of a single resource by the key (key is the id by default)
 *
 * @param key
 * @return promise with resolving the data of an resource
 */
```

```
/**
 * beforeCreateCallback
 * the callback wich is called before opening the create form
 */
```

```
/**
 * createCallBack
 * the callback which is called when the create form is saved
 *
 * @return promise
 */
```

```
/**
 * beforeUpdateCallback
 * the callback which is called before the update dialog is opened
 */

```

```
/**
 * updateCallback
 * the callback wich is called when the update form is saved
 *
 * @return promise
 */
```

```
/**
 * deleteCallback
 * the callback which is called when the delete action is called
 *
 * @return promise
 */
```

```
/**
 * useResourceKeyInUrl
 * Do you want the resource key (by default the resource's id) in the hash in the url?
 *
 * @return boolean
 */
```

```
/**
 * resourceKeyName
 * What is the name of the resource key? (default: id)
 * Notice: useResourceKeyInUrl must be true to use this property
 *
 * @return string
 */
```

```
/**
 * getItemByCallback
 * find items by a callback (true) or from the items array (false)
 *
 * @return string
 */
```
            
```
/**
 * tableContent
 * @param array with object(s) for each column in the table
 *     {
 *         text:       string              the text which is presented above the column
 *         align:      string
 *         sortable:   coolean
 *         value:      string
 *         columnType: object/component
 *         formatter: function             a function which returns a formatter value
 *     }
 */
``` 
     
```
/**
 * texts
 *
 * @return Object with the texts you want to overrule
 * {
 *     save: 'Save',
 *     from: 'from',
 *     till: 'till',
 *     'no-data': 'There is nothing found',
 *     'no-results': 'There is nothing found for this filter',
 *     'rows-per-page-text': 'Rows per page'
 * }
 */
```   
 
```
/**
 * meta
 *
 * @return Object with the meta you want to overrule
 * {
 *     name: 'Resource',
 *     namePlural: 'Resources'
 * }
 */
```

```
/**
 * rowsPerPageItems
 * The rows per page option selection
 *
 * @return array
 */
```

```
/**
 * rowsPerPage
 * The number of rows
 *
 * @return string
 */
```


```
canUpdate: {required: false, type: Boolean, default: true},
```
```
canUpdateResourceKey: {required: false, type: String, default: ''},
```
```
canAdd: {required: false, type: Boolean, default: true},
```
```
canDelete: {required: false, type: Boolean, default: true},
```
```
canDeleteResourceKey: {required: false, type: String, default: ''},
```
```
canSearch: {required: false, type: Boolean, default: false},
```
```
showSpeedDial: {required: false, type: Boolean, default: true},
```
```
speedDialDirection: {required: false, type: String}, //left, right, top, bottom
```
```
useCheckboxes: {required: false, type: Boolean},
```
```defaultSortBy {required: false, type: String}```
```defaultSortDesc {required: false, type: Boolean}```

## Events

selected

## functions

`reload` (`this.$refs.yourResource.reload()`) resets pagination and reloads it

## SPA example

``` javascript
<template>
    <vuetify-resource
        :getItemCallback="getItemFromApi"
        :getDataCallback="getDataFromApi"
        :tableContent="tableContent"
        :createCallback="createNews"
        :updateCallback="updateNews"
        :deleteCallback="deleteNews"
    >
        <template #createContent>
            place here your form
        </template>
        <template #updateContent>
            place here your form
        </template>
    </vuetify-resource>
</template>

<script>

import VuetifyResource from '@kingscode/vuetify-resource';

export default {
    components: {
        VuetifyResource,
    },
    name: 'News',
    data() {
        return {
            tableContent: [
                {
                    text: 'Titel',
                    align: 'left',
                    sortable: true,
                    value: 'title',
                },
            ],
            createForm: {values: {}},
            updateForm: {values: {}},
        };
    },
    methods: {
        /**
         * Get the data for the table from the API
         */
        getDataFromApi(pagination, search) {
            const { page, itemsPerPage, sortBy, sortDesc } = pagination;
            // sortBy and sortDesc are arrays, for example ['title'] and [false]
            const items = [{ id: 1, title: 'hello' }, { id: 2, title: 'hello2' }];
            return Promise.resolve({
                items,
                total: items.length, // this is the servers total
            });
        },
        /**
         * Get the data from one single resource, this is used for filling the forms
         */
        getItemFromApi(id) {
            return Promise.resolve({
                item: { id, title: 'hello' },
            });
        },
        /**
         * Create an item on the server
         */
        createNews() {
            return new Promise((resolve, reject) => {
                resolve();
            });
        },
        /**
         * Update an item on the server
         */
        updateNews(selected) {
            return new Promise((resolve, reject) => {
                resolve();
            });

        },

        /**
         * Delete an item on the server
         */
        deleteNews(items) {
            return new Promise((resolve, reject) => {
                resolve();
            });
        },
    },
};
</script>

```

## Extra information
- For debugging purposes when there is an error inside a callback, this will be outputted in a console.error if process.env.NODE_ENV === 'development'

## Development

``` bash
npm install
npm run dev    # playground on http://localhost:5199
npm test
npm run build
```

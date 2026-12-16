const options = {
  style: {
    edit: {},
    drop: {},
    create: {},
    search: {},
    default: null,
  },
};

/**
 * Set the global options
 *
 * @param newOptions.style.edit { color, icon }
 * @param newOptions.style.delete { color, icon }
 * @param newOptions.style.create { color, icon }
 * @param newOptions.style.search { icon }
 * @param newOptions.style.default { color, size, onlyCrudActions, onlySpeedDial }
 */
export function setOptions(newOptions) {
  if (newOptions && newOptions.style) {
    options.style.edit = newOptions.style.edit || {};
    options.style.drop = newOptions.style.delete || {};
    options.style.create = newOptions.style.create || {};
    options.style.search = newOptions.style.search || {};
    options.style.default = newOptions.style.default || null;
  }
}

export function getOptions() {
  return options;
}

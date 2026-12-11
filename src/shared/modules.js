// The list of modules, in order of priority. The menu and home page use it.
// To open a new module, give it a "page" and it becomes a link.
// Each id needs the words "name_id" and "desc_id" in i18n.js.

export const MODULES = [
  { id: 'ads', phase: 1, page: '/modules/ads/index.html' },
  { id: 'audience', phase: 2, page: '/modules/audience/index.html' },
  { id: 'strategy', phase: 3 },
  { id: 'copy', phase: 4, page: '/modules/copy/index.html' },
  { id: 'images', phase: 5 },
  { id: 'publishing', phase: 6 },
  { id: 'video', phase: 7 },
];

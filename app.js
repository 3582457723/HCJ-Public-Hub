import { snippets } from './snippets.js';

const icons = {
  code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>',
  sparkles: '<path d="M12 3c.8 4.5 3.5 7.2 8 8-4.5.8-7.2 3.5-8 8-.8-4.5-3.5-7.2-8-8 4.5-.8 7.2-3.5 8-8Zm7 13v5m-2.5-2.5h5M5 3v4M3 5h4"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  zap: '<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.4"/><path d="m16 16 4 4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  bookmark: '<path d="M6 5a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v15l-6-4-6 4Z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  activity: '<path d="M2 12h4l3-7 5 14 3-7h5"/>',
  button: '<rect x="3" y="6" width="18" height="12" rx="3"/><path d="M8 12h8"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.3"/><path d="m3 17 5-4 4 3 4-5 5 4"/>',
  loader: '<path d="M12 3a9 9 0 1 1-9 9m2.8-6.4.1-.1M3.5 9l.1-.2M9 3.5l.2-.1"/>',
  error: '<path d="m11 4-8 14a1 1 0 0 0 1 2h16a1 1 0 0 0 1-2L13 4a1 1 0 0 0-2 0Zm1 5v4m0 3h.01"/>',
  header: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/>',
  footer: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 15h18"/>',
  glow: '<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  sort: '<path d="M4 6h12M4 12h9M4 18h5m11 1V8m-3 8 3 3 3-3"/>',
  close: '<path d="m6 6 12 12m0-12L6 18"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.5"/>',
  play: '<path d="m8 5 12 7-12 7V5Z"/>',
  link: '<path d="M10 13a3.5 3.5 0 0 0 5 0l4-4a3.5 3.5 0 1 0-5-5l-2 2m0 5a3.5 3.5 0 0 0-5 0l-4 4a3.5 3.5 0 0 0 5 5l2-2"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
  upload: '<path d="M12 15V3m-4 4 4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
  'arrow-up': '<path d="M6 18 18 6M8 6h10v10"/>',
};

const categories = {
  animation: ['Animations', 'Animation', 'activity'],
  button: ['Buttons', 'Button', 'button'],
  background: ['Backgrounds', 'Background', 'image'],
  loading: ['Loaders', 'Loader', 'loader'],
  error: ['Error Pages', 'Error Page', 'error'],
  header: ['Headers', 'Header', 'header'],
  footer: ['Footers', 'Footer', 'footer'],
  glow: ['Glow Effects', 'Glow', 'glow'],
};

const starter = {
  html: '<button class="demo-button">Hello, DivLab!</button>',
  css: 'body {\n  min-height: 100vh;\n  display: grid;\n  place-items: center;\n  background: #171226;\n}\n\n.demo-button {\n  padding: 12px 22px;\n  border: 1px solid #bc9cff;\n  border-radius: 10px;\n  background: #7c49eb;\n  color: white;\n  cursor: pointer;\n}',
  js: "document.querySelector('.demo-button').addEventListener('click', (event) => {\n  event.currentTarget.textContent = 'Looking good!';\n});",
};

function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
}

function renderIcons(root) {
  for (const element of root.querySelectorAll('[data-icon]')) {
    element.innerHTML = icon(element.dataset.icon);
  }
}

const byId = (id) => document.getElementById(id);
const search = byId('search');
const grid = byId('card-grid');
const filters = byId('filters');
const savedToggle = byId('saved-toggle');
const sort = byId('sort');
const editor = byId('editor-dialog');
const publishDialog = byId('publish-dialog');
const publishForm = byId('publish-form');
const publishError = byId('publish-error');
const preview = byId('preview-holder');
const toast = byId('toast');
const languages = ['html', 'css', 'js'];
const codeFields = Object.fromEntries(languages.map((language) => [language, byId('code-' + language)]));
const localMode = document.documentElement.dataset.storage === 'local';
const storageKey = 'divlab-local-snippets';
const maxShareLength = 240_000;

let community = [];
let category = 'all';
let savedOnly = false;
let saved = readBookmarks();
let activeLanguage = 'html';
let activeSnippet = null;
let toastTimer;
let closeAfterPublish = false;

function readBookmarks() {
  try {
    const values = JSON.parse(localStorage.getItem('divlab-bookmarks') ?? '[]');
    return new Set(Array.isArray(values) ? values : []);
  } catch {
    return new Set();
  }
}

function isLocalSnippet(item) {
  if (!item || typeof item !== 'object') return false;
  const fieldLimits = { title: 64, description: 240, author: 32, html: 20_000, css: 20_000, js: 20_000 };
  return Object.entries(fieldLimits).every(([key, limit]) => typeof item[key] === 'string' && item[key].length <= limit) &&
    item.title.trim() && Object.hasOwn(categories, item.category) &&
    /^local-[a-f0-9-]{36}$/.test(item.id) && typeof item.createdAt === 'string' &&
    Number.isFinite(Date.parse(item.createdAt));
}

function readLocalSnippets() {
  try {
    const items = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(items) ? items.filter(isLocalSnippet) : [];
  } catch {
    return [];
  }
}

function readSharedSnippet(hash) {
  if (!localMode || !hash.startsWith('#snippet=') || hash.length > maxShareLength) return null;
  try {
    const item = JSON.parse(new URLSearchParams(hash.slice(1)).get('snippet'));
    return isLocalSnippet(item) ? item : null;
  } catch {
    return null;
  }
}

function openSharedSnippet() {
  if (!location.hash.startsWith('#snippet=')) return;
  const shared = readSharedSnippet(location.hash);
  if (shared) openEditor(shared);
  else notify('This snippet could not be found.');
}

function notify(message) {
  const activeDialog = [publishDialog, byId('docs-dialog'), editor].find((dialog) => dialog.open);
  (activeDialog ?? document.body).append(toast);
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2900);
}

function makeIcon(name) {
  const element = document.createElement('span');
  element.dataset.icon = name;
  element.innerHTML = icon(name);
  return element;
}

function buildDocument(code, isolated, thumbnail = false) {
  const css = code.css.replace(/<(?=\/style)/gi, '\\3C ');
  const script = JSON.stringify(code.js).replaceAll('<', '\\u003c');
  const previewAttribute = thumbnail ? ' data-divlab-preview="thumbnail"' : '';
  const policy = isolated
    ? '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data: blob:; font-src data:; form-action \'none\'; base-uri \'none\'">'
    : '';
  const defaults = '*, *::before, *::after { box-sizing: border-box; } body { margin: 0; }\n';
  const reducedMotion = '@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; } }';
  return '<!doctype html>\n<html lang="en"' + previewAttribute + '>\n<head>\n<meta charset="utf-8">\n' + policy +
    '\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<style>\n' +
    defaults + css + '\n' + reducedMotion + '\n</style>\n</head>\n<body>\n' + code.html +
    '\n<script>\n{ const script = document.createElement("script"); script.textContent = ' + script +
    '; document.body.append(script); }\n</script>\n</body>\n</html>';
}

function makePreview(code, title, thumbnail = false) {
  const frame = document.createElement('iframe');
  frame.title = title;
  frame.setAttribute('sandbox', 'allow-scripts');
  frame.referrerPolicy = 'no-referrer';
  if (thumbnail) {
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    frame.loading = 'lazy';
  }
  frame.srcdoc = buildDocument(code, true, thumbnail);
  return frame;
}

function makeFilters() {
  const entries = [['all', ['All Snippets', '', 'grid']], ...Object.entries(categories)];
  for (const [id, [label, , glyph]] of entries) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'filter';
    button.dataset.category = id;
    button.setAttribute('aria-pressed', String(id === category));
    button.append(makeIcon(glyph), label);
    filters.append(button);
  }
  for (const [value, [, label]] of Object.entries(categories)) {
    byId('publish-category').add(new Option(label, value));
  }
}

function setBookmarkState(button, item) {
  const isSaved = saved.has(item.id);
  button.setAttribute('aria-pressed', String(isSaved));
  button.setAttribute('aria-label', (isSaved ? 'Unsave ' : 'Save ') + item.title);
  button.title = isSaved ? 'Remove bookmark' : 'Bookmark';
}

function makeCard(item) {
  const isCommunity = item.createdAt !== undefined;
  const card = document.createElement('article');
  card.className = 'card';

  const image = document.createElement('div');
  image.className = 'card-preview';
  if (isCommunity) {
    const glyph = makeIcon(categories[item.category][2]);
    glyph.className = 'community-icon';
    image.append(glyph);
  } else {
    image.append(makePreview(item, item.title + ' preview', true));
  }

  const body = document.createElement('div');
  body.className = 'card-body';
  const title = document.createElement('h3');
  title.className = 'card-title';
  const open = document.createElement('button');
  open.type = 'button';
  open.className = 'card-open';
  open.textContent = item.title;
  open.addEventListener('click', () => openEditor(item));
  title.append(open);

  const description = document.createElement('p');
  description.className = 'card-description';
  description.textContent = item.description;
  description.title = item.description;
  description.hidden = !item.description;

  const footer = document.createElement('div');
  footer.className = 'card-footer';
  const tag = document.createElement('span');
  tag.className = 'category-tag';
  tag.dataset.category = item.category;
  tag.textContent = categories[item.category][1];
  const author = document.createElement('span');
  author.className = 'card-author';
  author.textContent = item.author || 'DivLab Studio';
  footer.append(tag, author);
  body.append(title, description, footer);

  const bookmark = document.createElement('button');
  bookmark.type = 'button';
  bookmark.className = 'icon-button card-bookmark';
  bookmark.append(makeIcon('bookmark'));
  setBookmarkState(bookmark, item);
  bookmark.addEventListener('click', () => {
    if (saved.has(item.id)) saved.delete(item.id);
    else saved.add(item.id);
    try {
      localStorage.setItem('divlab-bookmarks', JSON.stringify([...saved]));
    } catch {
      notify('Bookmarks are available for this session.');
    }
    setBookmarkState(bookmark, item);
    if (savedOnly) {
      renderGallery();
      (grid.querySelector('.card-bookmark, #reset-filters') ?? savedToggle).focus();
    }
  });

  card.append(image, body, bookmark);
  return card;
}

function renderEmpty() {
  const panel = document.createElement('div');
  panel.className = 'empty-state';
  const title = document.createElement('h3');
  title.textContent = savedOnly ? 'No matching bookmarks' : 'No matching snippets';
  const message = document.createElement('p');
  message.textContent = savedOnly ? 'Use the bookmark on a card to save a snippet.' : 'Try a different search or category.';
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.id = 'reset-filters';
  reset.className = 'button secondary';
  reset.textContent = 'Show all snippets';
  reset.addEventListener('click', () => {
    savedOnly = false;
    category = 'all';
    search.value = '';
    renderGallery();
    filters.querySelector('[data-category="all"]').focus();
  });
  panel.append(title, message, reset);
  return panel;
}

function renderGallery() {
  const query = search.value.trim().toLowerCase();
  const candidates = sort.value === 'featured' ? [...snippets, ...community] : [...community, ...snippets];
  const results = candidates.filter((item) => {
    const searchable = [item.title, item.description, item.author, ...categories[item.category].slice(0, 2)].join(' ').toLowerCase();
    return (category === 'all' || category === item.category) &&
      (!savedOnly || saved.has(item.id)) && searchable.includes(query);
  });
  if (sort.value === 'title') results.sort((first, second) => first.title.localeCompare(second.title));
  byId('collection-heading').textContent = savedOnly ? 'Saved snippets' : 'Explore snippets';
  byId('results-count').textContent = results.length + (results.length === 1 ? ' snippet' : ' snippets');
  savedToggle.setAttribute('aria-pressed', String(savedOnly));
  for (const button of filters.querySelectorAll('[data-category]')) {
    button.setAttribute('aria-pressed', String(category === button.dataset.category));
  }
  grid.replaceChildren(...(results.length ? results.map(makeCard) : [renderEmpty()]));
}

function getCode() {
  return Object.fromEntries(languages.map((language) => [language, codeFields[language].value]));
}

function setLanguage(language, focusTab = false) {
  activeLanguage = language;
  for (const name of languages) {
    const selected = language === name;
    const tab = byId('tab-' + name);
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    byId('panel-' + name).hidden = !selected;
    if (selected && focusTab) tab.focus();
  }
}

function runPreview() {
  preview.replaceChildren(makePreview(getCode(), 'Snippet output'));
}

function showPreviewHint(text) {
  const message = document.createElement('p');
  message.className = 'preview-hint';
  message.textContent = text;
  preview.replaceChildren(message);
}

function openEditor(item, blank = false) {
  activeSnippet = item;
  const code = item ?? (blank ? { html: '', css: '', js: '' } : starter);
  for (const language of languages) codeFields[language].value = code[language];
  byId('editor-title').textContent = item?.title ?? (blank ? 'Create a snippet' : 'Playground');
  byId('editor-meta').textContent = item ? categories[item.category][1] + ' · ' + (item.author || 'DivLab Studio') : 'HTML · CSS · JavaScript';
  byId('share-snippet').hidden = !item;
  setLanguage('html');
  if (item?.createdAt) showPreviewHint('Click Run to preview this community snippet.');
  else if (blank) showPreviewHint('Write your code and click Run to preview it here.');
  else runPreview();
  if (!editor.open) editor.showModal();
  if (blank) codeFields.html.focus();
}

async function copyText(text) {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Retain the fallback for browsers that deny Clipboard API access.
    }
  }
  const focused = document.activeElement;
  const field = document.createElement('textarea');
  field.value = text;
  field.style.position = 'fixed';
  field.style.opacity = '0';
  (editor.open ? editor : document.body).append(field);
  field.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    field.remove();
    focused?.focus();
  }
}

function shareUrl(item) {
  const url = new URL('./', document.baseURI);
  if (localMode && item.id.startsWith('local-')) {
    url.hash = new URLSearchParams({ snippet: JSON.stringify(item) }).toString();
  } else {
    url.searchParams.set('snippet', item.id);
  }
  return url.href;
}

function downloadSnippet() {
  const code = getCode();
  const objectUrl = URL.createObjectURL(new Blob([buildDocument(code, false)], { type: 'text/html' }));
  const link = document.createElement('a');
  link.href = objectUrl;
  const filename = (activeSnippet?.title ?? 'divlab-snippet').replace(/[^\p{Letter}\p{Number}_-]+/gu, '-').replace(/^-+|-+$/g, '');
  link.download = (filename || 'divlab-snippet') + '.html';
  link.click();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
}

function openPublish() {
  if (!Object.values(getCode()).some((value) => value.trim())) {
    notify('Add HTML, CSS, or JavaScript before publishing.');
    return;
  }
  publishForm.reset();
  publishError.hidden = true;
  if (activeSnippet) {
    publishForm.elements.title.value = activeSnippet.title.slice(0, 58) + ' remix';
    publishForm.elements.category.value = activeSnippet.category;
    publishForm.elements.description.value = activeSnippet.description;
  }
  publishDialog.showModal();
}

async function saveSnippet(event) {
  event.preventDefault();
  const submit = byId('submit-publish');
  const metadata = Object.fromEntries(new FormData(publishForm));
  const code = getCode();
  publishError.hidden = true;
  if (!metadata.title.trim() || Object.values(code).some((value) => value.length > 20_000)) {
    publishError.textContent = 'Enter a title and keep each code tab under 20,000 characters.';
    publishError.hidden = false;
    return;
  }
  submit.disabled = true;
  try {
    const payload = {
      title: metadata.title.trim(),
      category: metadata.category,
      description: metadata.description.trim(),
      author: metadata.author.trim() || 'Anonymous',
      ...code,
    };
    let item;
    if (localMode) {
      item = { ...payload, id: 'local-' + crypto.randomUUID(), createdAt: new Date().toISOString() };
      const items = [item, ...readLocalSnippets()];
      localStorage.setItem(storageKey, JSON.stringify(items));
      community = items;
    } else {
      const response = await fetch('/api/snippets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('Publication failed');
      item = await response.json();
      community = [item, ...community.filter((entry) => entry.id !== item.id)];
    }
    sort.value = 'newest';
    savedOnly = false;
    category = 'all';
    search.value = '';
    renderGallery();
    closeAfterPublish = true;
    publishDialog.close();
    openEditor(item);
    notify(localMode ? 'Saved in this browser.' : 'Published to the gallery. Your share link is ready.');
  } catch {
    publishError.textContent = localMode
      ? 'The snippet could not be saved. Check browser storage and try again.'
      : 'The snippet could not be published. Check the server connection and try again.';
    publishError.hidden = false;
  } finally {
    submit.disabled = false;
  }
}

async function loadCommunity() {
  const url = new URL(location.href);
  const linkedId = url.searchParams.get('snippet');
  const featured = snippets.find((item) => item.id === linkedId);
  if (featured) openEditor(featured);
  if (localMode) {
    community = readLocalSnippets();
    if (community.length) renderGallery();
    if (!featured && url.hash.startsWith('#snippet=')) openSharedSnippet();
    else if (!featured && linkedId) notify('This snippet could not be found.');
    return;
  }
  try {
    const response = await fetch('/api/snippets');
    if (!response.ok) throw new Error('Gallery request failed');
    const items = await response.json();
    community = [...new Map([...community, ...items].map((item) => [item.id, item])).values()];
    renderGallery();
    const linkedItem = community.find((item) => item.id === linkedId);
    if (linkedItem && !editor.open) openEditor(linkedItem);
    else if (linkedId && !featured && !linkedItem) notify('This snippet could not be found.');
  } catch {
    const notice = byId('collection-notice');
    notice.textContent = 'Community snippets are temporarily unavailable.';
    notice.hidden = false;
  }
}

renderIcons(document);
makeFilters();
renderGallery();
if (localMode) {
  byId('publish-mode-hint').hidden = false;
  byId('submit-publish').lastChild.textContent = ' Save snippet';
  byId('docs-publication').textContent = 'Published snippets are saved in the current browser. Copy a share link to let someone else open a copy. Bookmarks are also stored in your browser.';
  window.addEventListener('hashchange', openSharedSnippet);
}
void loadCommunity();

filters.addEventListener('click', (event) => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  category = button.dataset.category;
  renderGallery();
});
search.addEventListener('input', renderGallery);
sort.addEventListener('change', renderGallery);
savedToggle.addEventListener('click', () => {
  savedOnly = !savedOnly;
  if (savedOnly) {
    search.value = '';
    category = 'all';
  }
  renderGallery();
  byId('explore').scrollIntoView();
});

document.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'playground') openEditor(null);
  if (action === 'publish') openEditor(null, true);
  if (action === 'docs') byId('docs-dialog').showModal();
  const closeTarget = event.target.closest('[data-close]')?.closest('dialog');
  if (closeTarget === publishDialog && byId('submit-publish').disabled) return;
  closeTarget?.close();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== '/' || event.metaKey || event.altKey || event.ctrlKey ||
      document.querySelector('dialog[open]') ||
      event.target.matches('input, textarea, select, [contenteditable]')) return;
  event.preventDefault();
  search.focus();
});
byId('editor-tabs').addEventListener('click', (event) => {
  const language = event.target.closest('[data-language]')?.dataset.language;
  if (language) setLanguage(language);
});
byId('editor-tabs').addEventListener('keydown', (event) => {
  if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const active = languages.indexOf(activeLanguage);
  const indexes = { ArrowRight: (active + 1) % 3, ArrowLeft: (active + 2) % 3, Home: 0, End: 2 };
  setLanguage(languages[indexes[event.key]], true);
});
byId('run-code').addEventListener('click', runPreview);
byId('copy-code').addEventListener('click', async () => {
  const copied = await copyText(codeFields[activeLanguage].value);
  notify(copied ? 'Code copied.' : 'Copy was unavailable. Select the code to copy it manually.');
});
byId('share-snippet').addEventListener('click', async () => {
  if (!activeSnippet) return;
  const url = shareUrl(activeSnippet);
  if (url.length > maxShareLength) {
    notify('This snippet is too large for a share link. Use Download HTML to share it.');
    return;
  }
  const copied = await copyText(url);
  if (copied) notify('Share link copied.');
  else window.prompt('Copy this share link:', url);
});
byId('download-code').addEventListener('click', downloadSnippet);
byId('publish-code').addEventListener('click', openPublish);
publishForm.addEventListener('submit', saveSnippet);
publishDialog.addEventListener('cancel', (event) => {
  if (byId('submit-publish').disabled) event.preventDefault();
});
publishDialog.addEventListener('close', () => {
  if (!closeAfterPublish) byId('publish-code').focus();
  closeAfterPublish = false;
});
editor.addEventListener('close', () => {
  preview.replaceChildren();
  const url = new URL(location.href);
  if (url.searchParams.has('snippet') || url.hash.startsWith('#snippet=')) {
    url.searchParams.delete('snippet');
    if (url.hash.startsWith('#snippet=')) url.hash = '';
    history.replaceState(null, '', url);
  }
});

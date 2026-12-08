const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#primary-nav');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? '關閉選單' : '選單';
  nav.toggleAttribute('data-open', open);
  document.body.classList.toggle('menu-open', open);
}

if (menu) {
  menu.addEventListener('click', () => setMenu(!nav.hasAttribute('data-open')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.hasAttribute('data-open')) {
      setMenu(false);
      menu.focus();
    }
  });
  window.matchMedia('(max-width: 60rem)').addEventListener('change', () => setMenu(false));
  document.documentElement.classList.add('js');
}

const comparison = document.querySelector('#compare-images');
const viewControls = document.querySelector('.compare-buttons');
if (comparison && viewControls) {
  const views = viewControls.querySelectorAll('button');
  const photos = comparison.querySelectorAll('[data-photo]');
  for (const view of views) {
    view.addEventListener('click', () => {
      const showBoth = view.dataset.view === 'both';
      comparison.dataset.mode = showBoth ? 'pair' : 'single';
      for (const photo of photos) photo.hidden = !showBoth && photo.dataset.photo !== view.dataset.view;
      for (const button of views) button.setAttribute('aria-pressed', String(button === view));
    });
  }
  viewControls.hidden = false;
}

const inquiry = document.querySelector('[data-inquiry], #inquiry');
const copyButton = document.querySelector('#copy-inquiry');
if (inquiry && copyButton) {
  const projectData = document.querySelector('#project-titles');
  if (projectData) {
    const slug = new URLSearchParams(location.search).get('project');
    const title = new Map(JSON.parse(projectData.textContent)).get(slug);
    if (title) inquiry.textContent += '我參考的案例是「' + title + '」。';
  }
  const status = document.querySelector('#copy-status');
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(inquiry.textContent.trim());
      status.textContent = '已複製，可以貼到詢問訊息中。';
    } catch {
      status.textContent = '請選取下方文字自行複製。';
    }
  });
  copyButton.hidden = false;
}

const cooperationForm = document.querySelector('#cooperation-form');
if (cooperationForm) {
  const fields = [...cooperationForm.querySelectorAll('[required]')];
  const status = document.querySelector('#cooperation-status');
  const manualCopy = document.querySelector('#cooperation-copy');
  const manualText = document.querySelector('#cooperation-copy-text');

  cooperationForm.addEventListener('input', event => {
    if (fields.includes(event.target)) event.target.setCustomValidity('');
    status.textContent = '';
    manualCopy.hidden = true;
  });

  cooperationForm.addEventListener('submit', async event => {
    event.preventDefault();
    const values = fields.map(field => field.value.trim());
    const blankField = fields[values.indexOf('')];
    if (blankField) {
      blankField.setCustomValidity('請填寫此欄位。');
      blankField.reportValidity();
      return;
    }

    const text = fields.map((field, index) => field.labels[0].textContent + values[index]).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      manualCopy.hidden = true;
      status.textContent = '已複製需求內容，可以貼到詢問訊息中。';
    } catch {
      manualText.value = text;
      manualCopy.hidden = false;
      status.textContent = '請複製下方已選取的需求內容。';
      manualText.focus();
      manualText.select();
    }
  });
  cooperationForm.querySelector('button[type="submit"]').hidden = false;
}

const filter = document.querySelector('#project-filter');
if (filter) {
  const cards = [...document.querySelectorAll('[data-project-type]')];
  const links = [...document.querySelectorAll('[data-project-link]')];
  const cleanUrls = links.map(link => link.getAttribute('href'));
  const count = document.querySelector('#project-count');
  const clear = document.querySelector('#clear-filter');

  function showProjects(value) {
    filter.value = [...filter.options].some(option => option.value === value) ? value : '';
    for (const card of cards) card.hidden = Boolean(filter.value && card.dataset.projectType !== filter.value);
    for (const [index, link] of links.entries()) {
      const query = filter.value ? '?' + new URLSearchParams({type: filter.value}) : '';
      link.setAttribute('href', cleanUrls[index] + query);
    }
    const visible = cards.filter(card => !card.hidden).length;
    count.textContent = visible ? '共 ' + visible + ' 件' : '沒有符合條件的案例。';
    clear.hidden = visible !== 0;
  }

  function replaceCategory(requested) {
    showProjects(requested);
    const url = new URL(location.href);
    if (filter.value) url.searchParams.set('type', filter.value);
    else url.searchParams.delete('type');
    if (url.href !== location.href) {
      try {
        history.replaceState(null, '', url);
      } catch {
        // Static files can restrict history changes. Keep filtering and links available.
      }
    }
  }

  filter.addEventListener('change', () => replaceCategory(filter.value));
  clear.addEventListener('click', () => {
    replaceCategory('');
    filter.focus();
  });
  window.addEventListener('popstate', () => showProjects(new URLSearchParams(location.search).get('type')));
  replaceCategory(new URLSearchParams(location.search).get('type'));
  filter.closest('.filters').hidden = false;
}

const returnLink = document.querySelector('[data-return-projects]');
if (returnLink) {
  const category = new URLSearchParams(location.search).get('type');
  if (category) returnLink.setAttribute('href', returnLink.getAttribute('href') + '?' + new URLSearchParams({type: category}));
}

function openLinkedAnswer() {
  if (!location.hash) return;
  let id;
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    return;
  }
  const answer = document.getElementById(id);
  if (answer?.matches('.faq-list details')) answer.open = true;
}
window.addEventListener('hashchange', openLinkedAnswer);
openLinkedAnswer();

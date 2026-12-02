const menuToggle = document.querySelector('.menu-toggle');
const primaryNav = document.querySelector('.nav');

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.textContent = open ? '關閉選單' : '選單';
  primaryNav.dataset.open = String(open);
}

menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') === 'false'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});
matchMedia('(max-width:800px)').addEventListener('change', () => setMenu(false));

const inquiry = document.querySelector('[data-inquiry]');
if (inquiry) {
  const project = new URLSearchParams(location.search).get('project');
  const titles = new Map(JSON.parse(document.querySelector('#project-titles').textContent));
  const name = titles.get(project);
  if (name) {
    inquiry.textContent = '我在官網看到「' + name + '」案例。' + inquiry.textContent;
    document.querySelector('#inquiry-source').textContent = '你正在詢問「' + name + '」相關的改造需求。';
  }
  const copyStatus = document.querySelector('#copy-status');
  document.querySelector('#copy-inquiry').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(inquiry.textContent.trim());
      copyStatus.textContent = '已複製，可貼到 Instagram 私訊。';
      return;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(inquiry);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      let copied = false;
      try { copied = document.execCommand('copy'); } catch { /* Keep the text selected for manual copying. */ }
      if (copied) selection.removeAllRanges();
      copyStatus.textContent = copied ? '已複製，可貼到 Instagram 私訊。' : '已選取範例，請使用裝置的複製功能。';
    }
  });
}

const dialog = document.querySelector('#photo-dialog');
if (dialog && typeof dialog.showModal === 'function') {
  const thumbnails = [...document.querySelectorAll('.photo-open')];
  const fullPhoto = dialog.querySelector('img');
  const caption = dialog.querySelector('#photo-caption');
  const close = dialog.querySelector('[data-close]');
  let index = 0;
  let opener;
  function showPhoto(next) {
    index = (next + thumbnails.length) % thumbnails.length;
    const thumbnail = thumbnails[index];
    fullPhoto.src = thumbnail.href;
    fullPhoto.alt = thumbnail.querySelector('img').alt;
    caption.textContent = (index + 1) + ' / ' + thumbnails.length + '　' + thumbnail.closest('figure').querySelector('figcaption').textContent;
  }
  thumbnails.forEach((thumbnail, position) => thumbnail.addEventListener('click', event => {
    event.preventDefault();
    opener = thumbnail;
    showPhoto(position);
    dialog.showModal();
    close.focus();
  }));
  dialog.querySelector('[data-previous]').addEventListener('click', () => showPhoto(index - 1));
  dialog.querySelector('[data-next]').addEventListener('click', () => showPhoto(index + 1));
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => opener.focus());
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    showPhoto(index + (event.key === 'ArrowLeft' ? -1 : 1));
  });
}

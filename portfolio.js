'use strict';

const header = document.querySelector('.header');
const menu = header.querySelector('.menu-toggle');
const nav = header.querySelector('nav');
const links = [...nav.querySelectorAll('a')];
const narrow = matchMedia('(max-width: 760px)');

menu.hidden = false;
function openMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => openMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    openMenu(false);
    menu.focus();
  }
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) openMenu(false);
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) openMenu(false);
});
narrow.addEventListener('change', () => openMenu(false));

const sections = links.map(link => document.querySelector(link.hash));
function currentSection() {
  const line = header.offsetHeight + window.innerHeight * .18;
  const section = sections.find(item => {
    const rect = item.getBoundingClientRect();
    return rect.top <= line && rect.bottom > line;
  });
  links.forEach(link => {
    if (section && link.hash === '#' + section.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', currentSection, {passive:true});
currentSection();

const filters = document.querySelector('.filters');
const projects = [...document.querySelectorAll('.project')];
filters.hidden = false;
filters.addEventListener('click', event => {
  const selected = event.target.closest('button');
  if (!selected) return;
  const category = selected.textContent;
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(selected === button));
  }
  for (const project of projects) {
    project.hidden = category !== 'All' && category !== project.dataset.category;
  }
  const count = projects.filter(item => !item.hidden).length;
  document.querySelector('#count').textContent = count + ' projects shown';
});

// Without dialog support, projects expand inline and certificates link to the preview files.
const dialog = document.querySelector('#preview');
const content = dialog.querySelector('.detail-body');
if (typeof dialog.showModal === 'function') {
  function show(node) {
    content.replaceChildren(node);
    content.querySelector('h3').id = 'detail-title';
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  for (const project of projects) {
    const trigger = project.querySelector('summary');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', event => {
      event.preventDefault();
      show(project.querySelector('.case').cloneNode(true));
    });
  }
  for (const cert of document.querySelectorAll('.cert')) {
    cert.setAttribute('aria-haspopup', 'dialog');
    cert.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const fragment = document.createDocumentFragment();
      const image = new Image();
      image.src = cert.href;
      image.alt = 'Certificate preview for Mohamed Dridi, ' + cert.querySelector('h3').textContent;
      fragment.append(cert.querySelector('.certificate').cloneNode(true), image);
      show(fragment);
    });
  }
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => content.replaceChildren());
}

// A decorative field of points, drawn only when the layout changes.
const canvas = document.querySelector('#wave');
const portrait = document.querySelector('.portrait');
function drawWave() {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const {top, width, height} = canvas.getBoundingClientRect();
  const photo = portrait.getBoundingClientRect();
  const small = narrow.matches;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.scale(dpr, dpr);
  const middle = photo.top - top + photo.height * .56;
  const amplitude = photo.height * .28;
  const step = small ? 5 : 7.5;
  const start = small ? 0 : width * .27;
  const gradient = ctx.createLinearGradient(start, 0, width, 0);
  gradient.addColorStop(0, small ? '#388bfc' : 'transparent');
  gradient.addColorStop(.17, small ? '#4196ff' : '#2e73f666');
  gradient.addColorStop(.45, '#499bff');
  gradient.addColorStop(1, '#3a87ff');
  ctx.fillStyle = gradient;
  for (let row = 0; row < 35; row++) {
    const v = row / 34;
    ctx.globalAlpha = .62 * Math.sin(Math.PI * v) ** 1.1;
    ctx.beginPath();
    for (let x = start; x < width + step; x += step) {
      const t = (x - start) / (width - start);
      const y = middle + amplitude * (
        Math.sin(t * 8 - 1.4 + v * 2) * .86 + (v - .5) * 1.8 +
        Math.cos(5 * t + 1 + v * 2.4) * .52 + .9 - t * 1.45
      );
      const r = (small ? .89 : 1.28) * (1 - .46 * v);
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.fill();
  }
}
if ('ResizeObserver' in window) new ResizeObserver(drawWave).observe(canvas);
else drawWave();

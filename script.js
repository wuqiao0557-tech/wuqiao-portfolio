const header = document.querySelector('.header');
const menu = header.querySelector('.menu');
const nav = header.querySelector('nav');
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
const compact = matchMedia('(max-width: 760px)');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
header.classList.add('enhanced');
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && (!nav.contains(event.target) || event.target.closest('a'))) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
compact.addEventListener('change', () => setMenu(false));

let active = -1;
let scheduled = false;
function updateNav() {
  const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  const line = header.offsetHeight + Math.min(innerHeight * .22, 180);
  let position = 0;
  sections.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= line) position = i;
  });
  if (end) position = links.length - 1;
  if (active !== position) {
    links[active]?.removeAttribute('aria-current');
    links[position].setAttribute('aria-current', 'location');
    active = position;
  }
  scheduled = false;
}
function scheduleNav() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateNav);
}
window.addEventListener('scroll', scheduleNav, {passive: true});
window.addEventListener('resize', scheduleNav);
window.addEventListener('pageshow', scheduleNav);
updateNav();

const works = [...document.querySelectorAll('.work')];
const indexBar = document.querySelector('.work-index');
const controls = document.querySelector('.controls');
const number = n => String(n + 1).padStart(2, '0');
let selected = 0;

function displayWork(target, animate = true) {
  selected = (target + works.length) % works.length;
  works.forEach((article, i) => {
    article.hidden = i !== selected;
    indexBar.children[i].setAttribute('aria-pressed', String(i === selected));
  });
  controls.querySelector('b').textContent = number(selected);
  controls.style.setProperty('--fraction', (selected + 1) / works.length);
  if (animate && !reduceMotion.matches) {
    works[selected].animate([{opacity:.45}, {opacity:1}], {duration:350, easing:'ease-out'});
  }
}

works.forEach((article, i) => {
  const title = article.querySelector('h3').textContent;
  const cover = article.querySelector('.cover');
  const img = cover.querySelector('img');
  const indexButton = document.createElement('button');
  indexButton.className = article.classList[1];
  const thumbnail = document.createElement('span');
  thumbnail.className = 'frame';
  const copy = img.cloneNode();
  copy.alt = '';
  copy.loading = 'lazy';
  thumbnail.append(copy);
  const label = document.createElement('span');
  label.textContent = title;
  const counter = document.createElement('i');
  counter.textContent = number(i);
  indexButton.append(thumbnail, counter, label);
  indexButton.addEventListener('click', () => displayWork(i));
  indexBar.append(indexButton);

  if (typeof window.openGallery !== 'function') return;
  const sheets = article.querySelector('.sheets');
  const images = [
    {src:cover.href, alt:img.alt.split(' · ').pop()},
    ...[...sheets.querySelectorAll('a')].map(link => ({src:link.href, alt:link.textContent}))
  ];
  const open = () => window.openGallery({title, images, index:0});
  const launch = document.createElement('button');
  launch.className = 'text-link gallery-link';
  launch.innerHTML = '查看图集 <span>（' + images.length + ' 张）</span><svg aria-hidden="true"><use href="#out"/></svg>';
  launch.addEventListener('click', open);
  sheets.replaceWith(launch);
  cover.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    open();
  });
});

controls.querySelector('.prev').addEventListener('click', () => displayWork(selected - 1));
controls.querySelector('.next').addEventListener('click', () => displayWork(selected + 1));
indexBar.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  displayWork(selected + (event.key === 'ArrowRight' ? 1 : -1));
  indexBar.children[selected].focus({preventScroll:true});
});
let touch;
const stage = document.querySelector('.works');
stage.addEventListener('touchstart', event => {
  touch = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
stage.addEventListener('touchend', event => {
  if (!touch || event.touches.length) return;
  const dx = event.changedTouches[0].clientX - touch.clientX;
  const dy = event.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx) > Math.max(52, Math.abs(dy) * 1.6)) displayWork(selected + (dx < 0 ? 1 : -1));
  touch = null;
}, {passive:true});
stage.addEventListener('touchcancel', () => { touch = null; });
displayWork(0, false);
controls.hidden = indexBar.hidden = false;

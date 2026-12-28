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

// Let the browser handle scrubbing and full screen. Only play one soundtrack at a time.
const films = [...document.querySelectorAll('.film video')];
for (const video of films) {
  const start = video.parentElement.querySelector('.start-film');
  const fallback = video.closest('.film').querySelector('.film-fallback');
  const showPoster = () => {
    video.controls = false;
    start.hidden = false;
  };
  const showPlayer = () => {
    video.controls = true;
    start.hidden = true;
  };
  start.addEventListener('click', async () => {
    showPlayer();
    video.focus({preventScroll: true});
    try {
      await video.play();
    } catch (error) {
      if (error.name !== 'AbortError') fallback.hidden = false;
    }
  });
  video.addEventListener('play', () => {
    showPlayer();
    for (const other of films) if (other !== video) other.pause();
  });
  video.addEventListener('playing', () => { fallback.hidden = true; });
  video.addEventListener('error', () => { fallback.hidden = false; });
  video.addEventListener('ended', () => {
    const focused = document.activeElement === video;
    video.load();
    showPoster();
    if (focused) start.focus({preventScroll: true});
  });
  showPoster();
}

// Each image comes from the same frame of a different Blender render.
const comparison = document.querySelector('.comparison');
const range = comparison.querySelector('input');
const modes = document.querySelector('.modes');
const frames = {
  day: ['晴日', '阳光照进水上乐园，水面映出滑道的倒影'],
  cool: ['冷池', '冷池里的红色滑道和暗色水面'],
  model: ['彩色模型', '同一机位下的滑道、泳池与钢架分色模型']
};
const leftLabel = comparison.querySelector('.label-left');
const rightLabel = comparison.querySelector('.label-right');

function updateSplit() {
  const value = range.valueAsNumber;
  comparison.style.setProperty('--split', value + '%');
  const available = comparison.clientWidth;
  leftLabel.hidden = available * value / 100 < 106;
  rightLabel.hidden = available * (100 - value) / 100 < 92;
  range.setAttribute('aria-valuetext', leftLabel.textContent + ' ' + value + '%，' +
    rightLabel.textContent + ' ' + (100 - value) + '%');
}
function setFrame(side, key) {
  const image = comparison.querySelector('.compare-' + side);
  image.src = 'assets/films/match-' + key + '.webp';
  image.alt = frames[key][1];
  comparison.querySelector('.label-' + side).textContent = frames[key][0];
}
for (const button of modes.querySelectorAll('button')) {
  button.addEventListener('click', () => {
    const model = button.dataset.mode === 'model';
    setFrame('left', model ? 'model' : 'day');
    setFrame('right', model ? 'day' : 'cool');
    for (const choice of modes.children) {
      choice.setAttribute('aria-pressed', String(choice === button));
    }
    range.value = '50';
    updateSplit();
  });
}
range.addEventListener('input', updateSplit);
window.addEventListener('resize', updateSplit);
modes.hidden = comparison.querySelector('.divider').hidden = range.hidden = false;
updateSplit();

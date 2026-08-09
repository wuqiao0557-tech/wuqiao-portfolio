const header=document.querySelector('.site-header');
const menuButton=document.querySelector('.menu-button');
const nav=document.querySelector('.nav');
const scrollTrace=document.querySelector('.scroll-trace');
const motionAllowed=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let scrollTicking=false;
function updateScrollStory(){
  const maxScroll=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  scrollTrace.style.transform=`scaleX(${Math.min(1,scrollY/maxScroll)})`;
  header.classList.toggle('scrolled',scrollY>40);
  if(motionAllowed)document.documentElement.style.setProperty('--hero-drift-y',`${Math.min(28,scrollY*.04)}px`);
  scrollTicking=false;
}
addEventListener('scroll',()=>{if(!scrollTicking){scrollTicking=true;requestAnimationFrame(updateScrollStory)}},{passive:true});
updateScrollStory();
menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',open);});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false')}));

document.querySelectorAll('a,button').forEach(control=>control.addEventListener('pointerdown',()=>{
  if(!motionAllowed)return;
  control.classList.remove('click-pulse');
  requestAnimationFrame(()=>control.classList.add('click-pulse'));
},{passive:true}));
document.addEventListener('animationend',event=>event.target.classList?.remove('click-pulse'));

const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}
}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));

const navLinks=[...nav.querySelectorAll('a[href^="#"]')];
const sectionObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return;
  navLinks.forEach(link=>{
    const current=link.getAttribute('href')===`#${entry.target.id}`;
    link.classList.toggle('active',current);
    if(current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');
  });
}),{rootMargin:'-35% 0px -55% 0px'});
document.querySelectorAll('main section[id]').forEach(section=>sectionObserver.observe(section));

const dialog=document.querySelector('.lightbox');
const dialogImage=dialog.querySelector('img');
document.querySelectorAll('.lightbox-trigger').forEach(button=>button.addEventListener('click',()=>{
  dialogImage.src=button.dataset.image;
  dialog.showModal();
  if(motionAllowed)dialogImage.animate([{opacity:.35,transform:'scale(.985)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.16,1,.3,1)'});
}));
dialog.querySelector('.lightbox-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
addEventListener('keydown',event=>{if(event.key==='Escape'&&dialog.open)dialog.close()});

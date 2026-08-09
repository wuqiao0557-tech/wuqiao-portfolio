const projects={
  fushan:{title:'富山名仕园',status:'已落地 / COMPLETED',summary:'从现场现状出发完成家具软装配置与空间氛围调整，并持续跟进现场协调与最终布置。',folder:'fushan',photos:[['photo-02.jpg','卫生间 · 改造前'],['photo-01.jpg','卫生间 · 改造后'],['photo-03.jpg','客厅 · 改造前'],['photo-04.jpg','客厅 · 改造后']]},
  shuijing:{title:'水晶湖郡云顶',status:'已落地 / COMPLETED',summary:'围绕客户预算与居住需求完成家具软装筛选、产品组合、报价整理及落地跟进。',folder:'shuijing',photos:[['photo-02.jpg','客厅 · 改造前'],['photo-01.jpg','客厅 · 改造后'],['photo-04.jpg','空间 · 改造前'],['photo-03.jpg','空间 · 改造后'],['photo-05.jpg','餐厅 · 改造后']]},
  hualin:{title:'华林花园',status:'施工中 / IN PROGRESS',summary:'参与方案深化、报价整理、合同衔接、家具包配置及施工协调。',folder:null,photos:[]},
  guanhong:{title:'冠宏花园',status:'施工中 / IN PROGRESS',summary:'根据台湾客户提供的户型、视频与参考资料梳理生活需求，完成空间优化提案与后续对接。',folder:null,photos:[]},
  bujiantian:{title:'不见天',status:'已落地 / COMPLETED',summary:'针对采光受限的室内空间，通过软装配置、色彩关系与陈设调整，改善空间氛围并完成现场落地。',folder:'bujiantian',photos:[['photo-01.jpg','现场对比 · 01'],['photo-02.jpg','现场对比 · 02'],['photo-03.jpg','现场对比 · 03']]}
};
const order=['fushan','shuijing','hualin','guanhong','bujiantian'];
const params=new URLSearchParams(location.search);
const key=projects[params.get('project')]?params.get('project'):'fushan';
const project=projects[key];
document.title=`${project.title}｜项目现场｜吴乔`;
document.querySelector('#project-title').textContent=project.title;
document.querySelector('#project-status').textContent=project.status;
document.querySelector('#project-summary').textContent=project.summary;
const grid=document.querySelector('#photo-grid');const empty=document.querySelector('#empty-state');
if(project.photos.length){project.photos.forEach(([file,label],index)=>{const path=`assets/site-photos/${project.folder}/${file}`;const button=document.createElement('button');button.className='onsite-card';button.dataset.image=path;button.innerHTML=`<img src="${path}" alt="${project.title}${label}" loading="lazy"><span>${label} / ${String(index+1).padStart(2,'0')}</span>`;grid.appendChild(button)})}else{empty.hidden=false}
const index=order.indexOf(key);function setSwitch(selector,target){const a=document.querySelector(selector);const k=order[(target+order.length)%order.length];a.href=`practice.html?project=${k}`;a.querySelector('strong').textContent=projects[k].title}setSwitch('#previous-project',index-1);setSwitch('#next-project',index+1);
const motionAllowed=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const scrollTrace=document.querySelector('.scroll-trace');
let scrollTicking=false;
function updateScrollTrace(){const maxScroll=Math.max(1,document.documentElement.scrollHeight-innerHeight);scrollTrace.style.transform=`scaleX(${Math.min(1,scrollY/maxScroll)})`;scrollTicking=false}
addEventListener('scroll',()=>{if(!scrollTicking){scrollTicking=true;requestAnimationFrame(updateScrollTrace)}},{passive:true});
updateScrollTrace();
document.querySelectorAll('a,button').forEach(control=>control.addEventListener('pointerdown',()=>{if(!motionAllowed)return;control.classList.remove('click-pulse');requestAnimationFrame(()=>control.classList.add('click-pulse'))},{passive:true}));
document.addEventListener('animationend',event=>event.target.classList?.remove('click-pulse'));
const dialog=document.querySelector('.lightbox');const dialogImage=dialog.querySelector('img');grid.addEventListener('click',event=>{const card=event.target.closest('.onsite-card');if(!card)return;dialogImage.src=card.dataset.image;dialog.showModal();if(motionAllowed)dialogImage.animate([{opacity:.35,transform:'scale(.985)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.16,1,.3,1)'})});dialog.querySelector('.lightbox-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});

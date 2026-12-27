const cases = [
  {
    id: 'fushan', title: '富山名仕园',
    summary: '根据原有的户型和家具位置调整软装，跟进现场协调和最后的摆放。客厅里，布艺沙发、圆形茶几和落地灯围出了一块休息区。',
    rooms: [
      ['客厅', [[3, '改造前', 1542], [4, '改造后', 1560]]],
      ['卫生间', [[2, '改造前', 1560], [1, '改造后', 1560]]]
    ]
  },
  {
    id: 'shuijing', title: '水晶湖郡云顶',
    summary: '按照住户的预算和生活习惯挑选家具，整理搭配方案与报价，再跟进现场布置。客厅与餐厅都用到了深色木材，和浅色地面形成对比。',
    rooms: [
      ['客厅', [[2, '改造前', 2026], [1, '改造后', 2040]]],
      ['休闲区', [[4, '改造前', 2035], [3, '改造后', 1560]]],
      ['餐厅', [[5, '改造后', 1532]]]
    ]
  },
  {
    id: 'bujiantian', title: '不见天',
    summary: '房间里的自然光有限。用浅色床品和地毯提亮卧室与客厅，在床边和沙发旁增加暖色灯光。',
    rooms: [
      ['卧室', [[1, '改造前后', 1280]]],
      ['客厅', [[2, '改造前后', 1280]]],
      ['客厅与餐区', [[3, '改造前后', 1280]]]
    ],
    paired: true
  },
  {
    id: 'hualin', title: '华林花园',
    summary: '参与住宅美化方案深化、报价整理和合同衔接。',
    note: '把方案中需要的家具整理成配套清单，配合报价与合同确认。进入施工阶段后，继续跟进现场协调。'
  },
  {
    id: 'guanhong', title: '冠宏花园',
    summary: '通过远程沟通了解住户的生活习惯，根据现有户型提出空间调整建议。',
    note: '对照住户提供的户型图、现场视频和参考图，梳理空间需求，整理成优化方案并跟进沟通。'
  }
];

const key = new URLSearchParams(location.search).get('project');
const current = Math.max(0, cases.findIndex(item => item.id === key));
const project = cases[current];
const {title, rooms} = project;
const grid = document.querySelector('#photo-grid');
const images = [];
document.title = title + '｜住宅实践｜吴乔';
document.querySelector('#project-title').textContent = title;
document.querySelector('#project-status').textContent = rooms ? '已落地' : '记录时施工中';
document.querySelector('#project-summary').textContent = project.summary;
if (rooms) {
  for (const [room, photos] of rooms) {
    const group = document.createElement('section');
    group.className = 'room-group';
    if (project.paired) group.classList.add('paired');
    const heading = document.createElement('h2');
    heading.textContent = room;
    group.append(heading);
    for (const [number, label, height] of photos) {
      const index = images.length;
      const src = 'assets/site-photos/' + project.id + '/photo-0' + number + '.jpg';
      const alt = room + ' · ' + label;
      images.push({src, alt});
      const link = document.createElement('a');
      link.className = 'onsite-card';
      link.href = src;
      link.innerHTML = '<div><span class="expand"><svg aria-hidden="true"><use href="#expand"/></svg></span></div><span></span>';
      const img = new Image(project.paired ? 2276 : 1170, height);
      img.alt = title + ' ' + alt;
      img.loading = index < 2 ? 'eager' : 'lazy';
      img.src = src;
      link.firstChild.prepend(img);
      link.lastChild.textContent = label;
      link.addEventListener('click', event => {
        if (!window.openGallery || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        window.openGallery({title, images, index});
      });
      group.append(link);
    }
    grid.append(group);
  }
} else {
  const note = document.querySelector('.work-note');
  note.querySelector('p').textContent = project.note;
  note.hidden = false;
}
function linkTo(selector, offset) {
  const item = cases[(current + offset + cases.length) % cases.length];
  const link = document.querySelector(selector);
  link.href = 'practice.html?project=' + item.id;
  link.querySelector('strong').textContent = item.title;
}
linkTo('#previous-project', -1);
linkTo('#next-project', 1);

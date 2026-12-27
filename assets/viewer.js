(() => {
  const icon = path => `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
  const digits = value => String(value).padStart(2, '0');
  const clamp = (n, min, max) => Math.min(Math.max(n, min), max);

  window.openGallery = ({ title, images, index = 0 }) => {
    if (!images?.length || document.querySelector('dialog.wqv')) return;
    const opener = document.activeElement;
    const position = { left: scrollX, top: scrollY, behavior: 'instant' };
    const dialog = document.createElement('dialog');
    dialog.className = 'wqv';
    dialog.setAttribute('aria-label', (title || '作品') + '图集');
    dialog.innerHTML = `
      <div class="wqv-top">
        <div class="wqv-title"></div>
        <button type="button" class="wqv-minus" aria-label="缩小" title="缩小 (-)">${icon('M5 12h14')}</button>
        <button type="button" class="wqv-fit" aria-label="还原图片" title="还原图片 (0)"></button>
        <button type="button" class="wqv-plus" aria-label="放大" title="放大 (+)">${icon('M5 12h14M12 5v14')}</button>
        <button type="button" class="wqv-close" aria-label="关闭图集" title="关闭 (Esc)" autofocus>${icon('M5 5l14 14M19 5 5 19')}</button>
      </div>
      <div class="wqv-stage">
        <img draggable="false" alt="">
        <div class="wqv-message" role="status"></div>
      </div>
      <button type="button" class="wqv-prev" aria-label="上一张" title="上一张 (←)">${icon('M20 12H4m7-7-7 7 7 7')}</button>
      <div class="wqv-caption" aria-live="polite" aria-atomic="true">
        <span class="wqv-count"></span>
        <span class="wqv-label"></span>
      </div>
      <button type="button" class="wqv-next" aria-label="下一张" title="下一张 (→)">${icon('M4 12h16m-7-7 7 7-7 7')}</button>`;

    const get = name => dialog.querySelector('.wqv-' + name);
    get('title').textContent = title || '作品图集';
    const stage = get('stage');
    const img = stage.querySelector('img');
    const pointers = new Map();
    let x = 0, y = 0, scale = 1, start, moved;

    function paint() {
      const maxX = Math.max(0, (img.offsetWidth * scale - stage.clientWidth) / 2);
      const maxY = Math.max(0, (img.offsetHeight * scale - stage.clientHeight) / 2);
      x = clamp(x, -maxX, maxX);
      y = clamp(y, -maxY, maxY);
      img.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
      stage.classList.toggle('wqv-zoomed', scale > 1);
      get('fit').textContent = Number(scale.toFixed(1)) + '×';
      get('minus').disabled = scale === 1;
      get('plus').disabled = scale === 8 || !img.naturalWidth;
    }

    // Keep the point under the mouse or between the fingers in place.
    function zoom(value, point) {
      if (!img.naturalWidth) return;
      const next = clamp(value, 1, 8);
      const rect = stage.getBoundingClientRect();
      const dx = point ? point.clientX - rect.left - rect.width / 2 : 0;
      const dy = point ? point.clientY - rect.top - rect.height / 2 : 0;
      x = dx + (x - dx) * next / scale;
      y = dy + (y - dy) * next / scale;
      scale = next;
      paint();
    }

    function show(target) {
      pointers.clear();
      index = (target + images.length) % images.length;
      const { src, alt } = images[index];
      x = y = 0;
      scale = 1;
      get('count').textContent = digits(index + 1) + '  /  ' + digits(images.length);
      get('label').textContent = alt || '';
      get('message').textContent = '图片加载中…';
      img.style.visibility = 'hidden';
      img.alt = alt || title || '作品图片';
      img.src = src;
      paint();
    }
    img.onload = () => {
      get('message').textContent = '';
      img.style.visibility = 'visible';
      paint();
    };
    img.onerror = () => { get('message').textContent = '暂时无法显示这张图片'; };
    get('prev').hidden = get('next').hidden = images.length < 2;
    get('prev').onclick = () => show(index - 1);
    get('next').onclick = () => show(index + 1);
    get('plus').onclick = () => zoom(scale * 1.5);
    get('minus').onclick = () => zoom(scale / 1.5);
    get('fit').onclick = () => zoom(1);
    get('close').onclick = () => dialog.close();
    dialog.onkeydown = event => {
      event.stopPropagation();
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      switch (event.key) {
        case 'ArrowLeft': show(index - 1); break;
        case 'ArrowRight': show(index + 1); break;
        case '+': case '=': zoom(scale * 1.5); break;
        case '-': zoom(scale / 1.5); break;
        case '0': zoom(1); break;
        default: return;
      }
      event.preventDefault();
    };
    stage.addEventListener('wheel', event => {
      if (event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      zoom(scale * Math.exp(-event.deltaY * 0.002), event);
    }, { passive: false });

    // Avoid a native fling consuming the next button tap after a fast swipe.
    stage.addEventListener('touchmove', event => {
      if (event.cancelable) event.preventDefault();
    }, { passive: false });

    // One pointer can swipe or pan. Two pointers set the zoom anchor.
    function pinch() {
      const [a, b] = pointers.values();
      return {
        clientX: (a.clientX + b.clientX) / 2,
        clientY: (a.clientY + b.clientY) / 2,
        distance: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY))
      };
    }
    stage.onpointerdown = event => {
      if (event.button !== 0 || pointers.size >= 2) return;
      stage.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, event);
      start = pointers.size === 1 ? event : null;
      moved = false;
    };
    stage.onpointermove = event => {
      const last = pointers.get(event.pointerId);
      if (!last) return;
      const before = pointers.size === 2 && pinch();
      pointers.set(event.pointerId, event);
      if (before) {
        const after = pinch();
        x += after.clientX - before.clientX;
        y += after.clientY - before.clientY;
        zoom(scale * after.distance / before.distance, after);
        return;
      }
      if (start && Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) > 6) moved = true;
      if (scale > 1) {
        x += event.clientX - last.clientX;
        y += event.clientY - last.clientY;
        paint();
      }
    };
    stage.onpointercancel = event => { pointers.delete(event.pointerId); start = null; };
    stage.onpointerup = event => {
      if (!pointers.delete(event.pointerId) || !start) return;
      const dx = event.clientX - start.clientX;
      const dy = event.clientY - start.clientY;
      if (scale === 1 && Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.3)) {
        show(index + (dx < 0 ? 1 : -1));
      } else if (!moved && Math.hypot(dx, dy) < 7) {
        if (start.target === img || scale > 1) zoom(scale === 1 ? 2.5 : 1, event);
        else dialog.close();
      }
    };

    dialog.onclose = () => {
      window.removeEventListener('resize', paint);
      dialog.remove();
      document.documentElement.classList.remove('wqv-lock');
      opener?.focus({ preventScroll: true });
      window.scrollTo(position);
    };
    document.body.append(dialog);
    document.documentElement.classList.add('wqv-lock');
    dialog.showModal();
    window.addEventListener('resize', paint);
    show(clamp(index, 0, images.length - 1));
  };
})();

/* MINDOX - تدوير وقلب الصور */
ToolRegistry.register('img-rotate', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let cur = null, angle = 0, flipH = false, flipV = false;
    ImgKit.picker(c, { onload: imgs => { cur = imgs[0]; apply(); } });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="krow">
        ${Kit.btn('rt-r', '⟳ 90°')}
        ${Kit.btn('rt-fh', ar ? '↔ قلب أفقي' : '↔ Flip H', 'ghost')}
        ${Kit.btn('rt-fv', ar ? '↕ قلب عمودي' : '↕ Flip V', 'ghost')}
      </div>
      <div id="rt-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#rt-r').onclick = () => { angle = (angle + 90) % 360; apply(); };
    ctl.querySelector('#rt-fh').onclick = () => { flipH = !flipH; apply(); };
    ctl.querySelector('#rt-fv').onclick = () => { flipV = !flipV; apply(); };
    async function apply() {
      if (!cur) return Kit.err('rt-res', ar ? 'اختر صورة أولاً' : 'Pick an image first');
      const w = cur.img.naturalWidth, h = cur.img.naturalHeight;
      const swap = angle % 180 !== 0;
      const cv = document.createElement('canvas');
      cv.width = swap ? h : w;
      cv.height = swap ? w : h;
      const ctx = cv.getContext('2d');
      ctx.translate(cv.width / 2, cv.height / 2);
      ctx.rotate(angle * Math.PI / 180);
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      ctx.drawImage(cur.img, -w / 2, -h / 2);
      const out = await ImgKit.showResult(cv, null, 'mindox-rotated.png', 'image/png');
      const res = document.getElementById('rt-res');
      res.innerHTML = '';
      res.appendChild(out);
    }
  }
});

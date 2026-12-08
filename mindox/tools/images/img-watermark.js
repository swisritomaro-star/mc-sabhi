/* MINDOX - علامة مائية متكررة */
ToolRegistry.register('img-watermark', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let cur = null;
    ImgKit.picker(c, { onload: imgs => { cur = imgs[0]; apply(); } });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.txt('wm-t', ar ? 'نص العلامة' : 'Watermark text', 'عبد الرحمان صبحي')}
      ${Kit.field(ar ? 'الشفافية %' : 'Opacity %', '<input type="range" id="wm-o" min="5" max="60" value="18" style="width:100%">')}
      <div id="wm-res"></div>`;
    c.appendChild(ctl);
    ['wm-t', 'wm-o'].forEach(i => ctl.querySelector('#' + i).addEventListener('input', apply));
    async function apply() {
      if (!cur) return;
      const w = cur.img.naturalWidth, h = cur.img.naturalHeight;
      const cv = ImgKit.draw(cur.img, w, h);
      const ctx = cv.getContext('2d');
      const text = Kit.val('wm-t').trim();
      if (!text) { document.getElementById('wm-res').innerHTML = ''; return; }
      const size = Math.round(Math.min(w, h) * 0.055);
      ctx.font = `bold ${size}px Cairo, sans-serif`;
      ctx.fillStyle = `rgba(255,255,255,${(Kit.numVal('wm-o') || 18) / 100})`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const stepX = ctx.measureText(text).width + size * 2, stepY = size * 5;
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-30 * Math.PI / 180);
      const R = Math.hypot(w, h) / 2;
      for (let y = -R; y <= R; y += stepY)
        for (let x = -R; x <= R; x += stepX) ctx.fillText(text, x, y);
      ctx.restore();
      const out = await ImgKit.showResult(cv, null, 'mindox-watermark.png', 'image/png');
      const res = document.getElementById('wm-res');
      res.innerHTML = '';
      res.appendChild(out);
    }
  }
});

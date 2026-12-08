/* MINDOX - قص الصور */
ToolRegistry.register('img-crop', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let cur = null;
    ImgKit.picker(c, { onload: imgs => {
      cur = imgs[0];
      const w = cur.img.naturalWidth, h = cur.img.naturalHeight;
      document.getElementById('cr-x').value = 0;
      document.getElementById('cr-y').value = 0;
      document.getElementById('cr-w').value = w;
      document.getElementById('cr-h').value = h;
      run();
    }});
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="kgrid2">
        ${Kit.num('cr-x', 'X', '0', 'min="0"')}${Kit.num('cr-y', 'Y', '0', 'min="0"')}
        ${Kit.num('cr-w', ar ? 'العرض' : 'W', '', 'min="1"')}${Kit.num('cr-h', ar ? 'الارتفاع' : 'H', '', 'min="1"')}
      </div>
      ${Kit.btn('cr-go', '✂ ' + I18n.t('run'))}
      <div id="cr-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#cr-go').onclick = run;
    async function run() {
      if (!cur) return Kit.err('cr-res', ar ? 'اختر صورة أولاً' : 'Pick an image first');
      let x = Kit.numVal('cr-x') || 0, y = Kit.numVal('cr-y') || 0, w = Kit.numVal('cr-w'), h = Kit.numVal('cr-h');
      if (!w || !h) return Kit.err('cr-res', ar ? 'أدخل الأبعاد' : 'Enter dimensions');
      x = Math.max(0, Math.min(x, cur.img.naturalWidth - 1));
      y = Math.max(0, Math.min(y, cur.img.naturalHeight - 1));
      w = Math.min(w, cur.img.naturalWidth - x);
      h = Math.min(h, cur.img.naturalHeight - y);
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      cv.getContext('2d').drawImage(cur.img, x, y, w, h, 0, 0, w, h);
      const out = await ImgKit.showResult(cv, null, 'mindox-crop.png', 'image/png');
      const res = document.getElementById('cr-res');
      res.innerHTML = '';
      res.appendChild(out);
    }
  }
});

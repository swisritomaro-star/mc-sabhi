/* MINDOX - تغيير حجم الصور */
ToolRegistry.register('img-resize', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let cur = null;
    ImgKit.picker(c, { onload: imgs => {
      cur = imgs[0];
      document.getElementById('rz-w').value = cur.img.naturalWidth;
      document.getElementById('rz-h').value = cur.img.naturalHeight;
      run();
    }});
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="kgrid2">${Kit.num('rz-w', ar ? 'العرض (px)' : 'Width (px)', '')}${Kit.num('rz-h', ar ? 'الارتفاع (px)' : 'Height (px)', '')}</div>
      <label class="chip"><input type="checkbox" id="rz-ratio" checked> ${ar ? 'الحفاظ على النسبة' : 'Keep ratio'}</label>
      ${Kit.btn('rz-go', I18n.t('run'))}
      <div id="rz-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#rz-ratio').parentElement.style.width = 'fit-content';
    let lock = false;
    ctl.querySelector('#rz-w').addEventListener('input', e => {
      if (lock || !cur || !document.getElementById('rz-ratio').checked) return;
      lock = true;
      document.getElementById('rz-h').value = Math.round(+e.target.value * cur.img.naturalHeight / cur.img.naturalWidth) || '';
      lock = false;
    });
    ctl.querySelector('#rz-h').addEventListener('input', e => {
      if (lock || !cur || !document.getElementById('rz-ratio').checked) return;
      lock = true;
      document.getElementById('rz-w').value = Math.round(+e.target.value * cur.img.naturalWidth / cur.img.naturalHeight) || '';
      lock = false;
    });
    ctl.querySelector('#rz-go').onclick = run;
    async function run() {
      if (!cur) return Kit.err('rz-res', ar ? 'اختر صورة أولاً' : 'Pick an image first');
      const w = Kit.numVal('rz-w'), h = Kit.numVal('rz-h');
      if (!w || !h) return Kit.err('rz-res', ar ? 'أدخل الأبعاد' : 'Enter dimensions');
      /* حافظ على صيغة المصدر (JPEG يبقى JPEG حتى لا يكبر الحجم) */
      const type = /^image\/(png|jpeg|webp)$/.test(cur.file.type) ? cur.file.type : 'image/png';
      const ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[type];
      const base = (cur.file.name || 'image').replace(/\.[^.]+$/, '');
      /* الأبعاد لم تتغير؟ أعد الملف الأصلي بلا إعادة ترميز */
      const out = (w === cur.img.naturalWidth && h === cur.img.naturalHeight)
        ? await ImgKit.showBlob(cur.file, { before: cur.file.size }, `${base}-${w}x${h}.${ext}`)
        : await ImgKit.showResult(ImgKit.draw(cur.img, w, h), { before: cur.file.size, q: 0.92 }, `${base}-${w}x${h}.${ext}`, type);
      const res = document.getElementById('rz-res');
      if (!res) return;
      res.innerHTML = '';
      res.appendChild(out);
    }
  }
});

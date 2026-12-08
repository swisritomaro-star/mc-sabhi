/* MINDOX - تنقيح الصور: طمس مناطق حساسة بمستطيلات سوداء */
ToolRegistry.register('sec-redact', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="drop" id="srd-drop">🖼️ ${ar ? 'اضغط لاختيار صورة' : 'Tap to pick an image'}</div>
      <div class="klabel" id="srd-hint">${ar ? 'اسحب فوق المناطق لطمسها' : 'Drag over areas to redact'}</div>
      <canvas id="srd-cv" style="max-width:100%;touch-action:none;border-radius:8px" hidden></canvas>
      <div class="krow">
        ${Kit.btn('srd-undo', '↩ ' + (ar ? 'تراجع' : 'Undo'), 'ghost')}
        ${Kit.btn('srd-dl', '⬇ ' + I18n.t('download'))}
      </div>
      <div id="srd-res"></div>`;
    c.appendChild(ctl);
    const cv = ctl.querySelector('#srd-cv');
    const ctx = cv.getContext('2d');
    let img = null, name = 'image', drawing = false, sx = 0, sy = 0;
    const history = [];
    ctl.querySelector('#srd-drop').onclick = async () => {
      const fs = await Kit.openFiles('image/*', false);
      if (!fs.length) return;
      name = fs[0].name.replace(/\.[^.]+$/, '');
      const url = URL.createObjectURL(fs[0]);
      img = new Image();
      img.onload = () => {
        cv.width = img.naturalWidth; cv.height = img.naturalHeight;
        ctx.drawImage(img, 0, 0);
        cv.hidden = false;
        history.length = 0;
        URL.revokeObjectURL(url);
      };
      img.src = url;
    };
    const pos = e => {
      const r = cv.getBoundingClientRect();
      return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height];
    };
    cv.addEventListener('pointerdown', e => {
      if (!img) return;
      drawing = true;
      history.push(ctx.getImageData(0, 0, cv.width, cv.height));
      [sx, sy] = pos(e);
      cv.setPointerCapture(e.pointerId);
    });
    cv.addEventListener('pointermove', e => {
      if (!drawing) return;
      const [x, y] = pos(e);
      const snap = history[history.length - 1];
      ctx.putImageData(snap, 0, 0);
      ctx.fillStyle = '#000';
      ctx.fillRect(Math.min(sx, x), Math.min(sy, y), Math.abs(x - sx), Math.abs(y - sy));
    });
    cv.addEventListener('pointerup', () => { drawing = false; });
    ctl.querySelector('#srd-undo').onclick = () => {
      if (history.length) ctx.putImageData(history.pop(), 0, 0);
    };
    ctl.querySelector('#srd-dl').onclick = () => {
      if (!img) return Kit.err('srd-res', ar ? 'اختر صورة أولاً' : 'Pick an image first');
      cv.toBlob(b => Kit.download(b, name + '-redacted.png'), 'image/png');
    };
  }
});

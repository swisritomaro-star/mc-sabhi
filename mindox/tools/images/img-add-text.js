/* MINDOX - إضافة نص على الصور */
ToolRegistry.register('img-add-text', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let cur = null;
    ImgKit.picker(c, { onload: imgs => { cur = imgs[0]; apply(); } });
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.txt('tx-t', ar ? 'النص' : 'Text', 'MINDOX')}
      <div class="kgrid2">
        ${Kit.num('tx-s', ar ? 'الحجم %' : 'Size %', '8', 'min="2" max="50"')}
        ${Kit.sel('tx-p', ar ? 'الموضع' : 'Position', [['tl', '↖'], ['tc', '↑'], ['tr', '↗'], ['cl', '←'], ['cc', '●'], ['cr', '→'], ['bl', '↙'], ['bc', '↓'], ['br', '↘']], 'bc')}
      </div>
      ${Kit.field(ar ? 'اللون' : 'Color', '<input type="color" id="tx-c" value="#ffffff">')}
      <div id="tx-res"></div>`;
    c.appendChild(ctl);
    ['tx-t', 'tx-s', 'tx-p', 'tx-c'].forEach(i => ctl.querySelector('#' + i).addEventListener('input', apply));
    async function apply() {
      if (!cur) return;
      const w = cur.img.naturalWidth, h = cur.img.naturalHeight;
      const cv = ImgKit.draw(cur.img, w, h);
      const ctx = cv.getContext('2d');
      const text = Kit.val('tx-t');
      if (!text.trim()) { document.getElementById('tx-res').innerHTML = ''; return; }
      const size = Math.round(Math.min(w, h) * (Kit.numVal('tx-s') || 8) / 100);
      ctx.font = `bold ${size}px Cairo, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const pos = Kit.val('tx-p');
      const pad = size;
      const x = pos[0] === 'l' ? pad : pos[0] === 'r' ? w - pad : w / 2;
      const y = pos[1] === 't' ? pad : pos[1] === 'b' ? h - pad : h / 2;
      ctx.shadowColor = 'rgba(0,0,0,.7)';
      ctx.shadowBlur = size / 6;
      ctx.fillStyle = Kit.val('tx-c');
      ctx.fillText(text, x, y);
      const out = await ImgKit.showResult(cv, null, 'mindox-text.png', 'image/png');
      const res = document.getElementById('tx-res');
      res.innerHTML = '';
      res.appendChild(out);
    }
  }
});

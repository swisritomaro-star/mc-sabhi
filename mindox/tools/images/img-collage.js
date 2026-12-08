/* MINDOX - كولاج (2-4 صور بشبكة) */
ToolRegistry.register('img-collage', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let cur = null;
    ImgKit.picker(c, { multiple: true, onload: imgs => {
      cur = imgs.slice(0, 4);
      run();
    }});
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `${Kit.num('co-s', ar ? 'طول ضلع الكولاج (px)' : 'Collage size (px)', '1080')}<div id="co-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#co-s').addEventListener('input', run);
    async function run() {
      if (!cur || cur.length < 2) return Kit.err('co-res', ar ? 'اختر صورتين إلى أربع' : 'Pick 2 to 4 images');
      const S = Kit.numVal('co-s') || 1080;
      const n = cur.length;
      const cols = n === 2 ? 2 : 2, rows = Math.ceil(n / 2);
      const cw = S / cols, chh = S / rows;
      const cv = document.createElement('canvas');
      cv.width = S; cv.height = S;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, S, S);
      cur.forEach((x, i) => {
        const cx = (i % 2) * cw, cy = Math.floor(i / 2) * chh;
        const scale = Math.max(cw / x.img.naturalWidth, chh / x.img.naturalHeight);
        const dw = x.img.naturalWidth * scale, dh = x.img.naturalHeight * scale;
        ctx.save();
        ctx.beginPath();
        ctx.rect(cx, cy, cw, chh);
        ctx.clip();
        ctx.drawImage(x.img, cx + (cw - dw) / 2, cy + (chh - dh) / 2, dw, dh);
        ctx.restore();
      });
      const out = await ImgKit.showResult(cv, null, 'mindox-collage.jpg', 'image/jpeg');
      const res = document.getElementById('co-res');
      res.innerHTML = '';
      res.appendChild(out);
    }
  }
});

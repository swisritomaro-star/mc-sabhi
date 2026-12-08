/* MINDOX - دمج صورتين */
ToolRegistry.register('img-merge', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let cur = null;
    ImgKit.picker(c, { multiple: true, onload: imgs => {
      cur = imgs.slice(0, 2);
      run();
    }});
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      ${Kit.sel('mg-dir', ar ? 'الاتجاه' : 'Direction', [['h', ar ? 'أفقي (جنباً إلى جنب)' : 'Side by side'], ['v', ar ? 'عمودي (فوق بعض)' : 'Stacked']])}
      <div id="mg-res"></div>`;
    c.appendChild(ctl);
    ctl.querySelector('#mg-dir').addEventListener('input', run);
    async function run() {
      if (!cur || cur.length < 2) return Kit.err('mg-res', ar ? 'اختر صورتين معاً' : 'Pick two images together');
      const [a, b] = cur;
      const dir = Kit.val('mg-dir');
      let w, h, pos;
      if (dir === 'h') {
        h = Math.max(a.img.naturalHeight, b.img.naturalHeight);
        const aw = a.img.naturalWidth * h / a.img.naturalHeight, bw = b.img.naturalWidth * h / b.img.naturalHeight;
        w = Math.round(aw + bw);
        pos = [[0, 0, aw, h], [aw, 0, bw, h]];
      } else {
        w = Math.max(a.img.naturalWidth, b.img.naturalWidth);
        const ah = a.img.naturalHeight * w / a.img.naturalWidth, bh = b.img.naturalHeight * w / b.img.naturalWidth;
        h = Math.round(ah + bh);
        pos = [[0, 0, w, ah], [0, ah, w, bh]];
      }
      const cv = document.createElement('canvas');
      cv.width = Math.round(w); cv.height = Math.round(h);
      const ctx = cv.getContext('2d');
      ctx.drawImage(a.img, ...pos[0]);
      ctx.drawImage(b.img, ...pos[1]);
      const out = await ImgKit.showResult(cv, null, 'mindox-merge.png', 'image/png');
      const res = document.getElementById('mg-res');
      res.innerHTML = '';
      res.appendChild(out);
    }
  }
});

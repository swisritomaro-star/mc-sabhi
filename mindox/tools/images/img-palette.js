/* MINDOX - استخراج الألوان من الصور */
ToolRegistry.register('img-palette', {
  render(c) {
    const ar = I18n.lang === 'ar';
    ImgKit.picker(c, { onload: imgs => {
      const { img } = imgs[0];
      const S = 100;
      const cv = ImgKit.draw(img, S, Math.max(1, Math.round(S * img.naturalHeight / img.naturalWidth)));
      const data = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
      const buckets = {};
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;
        const key = [data[i] >> 5, data[i + 1] >> 5, data[i + 2] >> 5].join(',');
        if (!buckets[key]) buckets[key] = { n: 0, r: 0, g: 0, b: 0 };
        const b = buckets[key];
        b.n++; b.r += data[i]; b.g += data[i + 1]; b.b += data[i + 2];
      }
      const top = Object.values(buckets).sort((a, b) => b.n - a.n).slice(0, 6).map(b => {
        const r = Math.round(b.r / b.n), g = Math.round(b.g / b.n), bl = Math.round(b.b / b.n);
        return '#' + [r, g, bl].map(x => x.toString(16).padStart(2, '0')).join('');
      });
      const res = document.createElement('div');
      res.className = 'kout glass';
      res.innerHTML = `<div class="swatches">` + top.map(hex =>
        `<div style="text-align:center"><div class="swatch" data-hex="${hex}" style="background:${hex}"></div><div style="font-size:11px;direction:ltr">${hex}</div></div>`).join('') + `</div>
        <div class="krow" style="margin-top:8px">${Kit.btn('pl-cp', I18n.t('copied') + ' ⧉', 'ghost')}</div>`;
      res.querySelectorAll('.swatch').forEach(s => s.onclick = () => Kit.copyText(s.dataset.hex));
      res.querySelector('#pl-cp').onclick = () => Kit.copyText(top.join('\n'));
      c.appendChild(res);
    }});
  }
});

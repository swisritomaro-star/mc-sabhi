/* MINDOX - تحويل الصور إلى أيقونات بمقاسات قياسية */
ToolRegistry.register('img-to-icon', {
  render(c) {
    const ar = I18n.lang === 'ar';
    ImgKit.picker(c, { onload: async imgs => {
      const { img, file } = imgs[0];
      const res = document.createElement('div');
      res.className = 'kout glass';
      res.innerHTML = `<div class="sect-h">${ar ? 'اختر المقاس للتنزيل' : 'Pick a size to download'}</div><div class="krow" id="ic-btns"></div><div id="ic-prev" style="margin-top:10px"></div>`;
      c.appendChild(res);
      const S = Math.min(img.naturalWidth, img.naturalHeight);
      const sq = document.createElement('canvas');
      sq.width = sq.height = S;
      sq.getContext('2d').drawImage(img, (img.naturalWidth - S) / 2, (img.naturalHeight - S) / 2, S, S, 0, 0, S, S);
      [48, 96, 192, 512].forEach(size => {
        const b = document.createElement('button');
        b.className = 'btn ghost';
        b.textContent = size + 'px';
        b.onclick = async () => {
          const cv = ImgKit.draw(sq, size, size);
          const blob = await Kit.canvasToBlob(cv, 'image/png');
          document.getElementById('ic-prev').innerHTML = `<img class="kimg" style="width:${size > 200 ? 200 : size}px" src="${URL.createObjectURL(blob)}">`;
          Kit.download(blob, `icon-${size}.png`);
        };
        res.querySelector('#ic-btns').appendChild(b);
      });
    }});
  }
});

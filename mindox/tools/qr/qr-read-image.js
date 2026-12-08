/* MINDOX - قراءة QR من صورة (jsQR) */
ToolRegistry.register('qr-read-image', {
  render(c) {
    const ar = I18n.lang === 'ar';
    ImgKit.picker(c, { onload: imgs => {
      const { img } = imgs[0];
      const cv = ImgKit.draw(img, img.naturalWidth, img.naturalHeight);
      const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height);
      const code = jsQR(d.data, d.width, d.height, { inversionAttempts: 'attemptBoth' });
      const res = document.createElement('div');
      if (code && code.data) {
        res.className = 'kout glass';
        const isUrl = /^https?:\/\//i.test(code.data);
        res.innerHTML = `<div class="kbadge">QR ✓</div>
          <div dir="auto" style="white-space:pre-wrap;margin:8px 0">${Kit.esc(code.data)}</div>
          <div class="krow">
            ${Kit.btn('qri-cp', I18n.t('copied') + ' ⧉', 'ghost')}
            ${isUrl ? `<a class="btn" href="${Kit.esc(code.data)}" target="_blank" rel="noopener" style="text-decoration:none;display:inline-flex;align-items:center;justify-content:center">${ar ? 'فتح الرابط ↗' : 'Open link ↗'}</a>` : ''}
          </div>`;
        res.querySelector('#qri-cp').onclick = () => Kit.copyText(code.data);
      } else {
        res.className = 'kout glass';
        res.innerHTML = `<div class="kerr">⚠️ ${ar ? 'لم يُعثر على QR في الصورة' : 'No QR code found in this image'}</div>`;
      }
      c.appendChild(res);
    }});
  }
});

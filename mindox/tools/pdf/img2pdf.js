/* MINDOX - تحويل الصور إلى PDF */
ToolRegistry.register('img2pdf', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let files = [];
    c.innerHTML = `
      ${Kit.btn('ip-pick', '🖼 ' + (ar ? 'اختيار صور' : 'Pick images'))}
      <div id="ip-list"></div>
      ${Kit.sel('ip-fit', ar ? 'الصفحة' : 'Page', [['fit', ar ? 'بحجم الصورة' : 'Fit image size'], ['a4', 'A4']])}
      ${Kit.btn('ip-go', '📄 ' + (ar ? 'إنشاء PDF' : 'Create PDF'))}
      <div id="ip-res"></div>`;
    document.getElementById('ip-pick').onclick = async () => {
      files = files.concat(await Kit.openFiles('image/*', true));
      document.getElementById('ip-list').innerHTML = files.map(f =>
        `<div class="kstat"><span>${Kit.esc(f.name)}</span><b>${Kit.fmtBytes(f.size)}</b></div>`).join('');
    };
    document.getElementById('ip-go').onclick = async () => {
      if (!files.length) return App.toast(ar ? 'اختر صوراً أولاً' : 'Pick images first');
      try {
        const doc = await PDFLib.PDFDocument.create();
        const fit = Kit.val('ip-fit');
        for (const f of files) {
          const bytes = await f.arrayBuffer();
          let img;
          if (/png/i.test(f.type)) img = await doc.embedPng(bytes);
          else if (/jpe?g/i.test(f.type)) img = await doc.embedJpg(bytes);
          else {
            const { img: im } = await Kit.loadImage(f);
            const blob = await Kit.canvasToBlob(ImgKit.draw(im, im.naturalWidth, im.naturalHeight), 'image/jpeg', 0.92);
            img = await doc.embedJpg(await blob.arrayBuffer());
          }
          const pw = fit === 'a4' ? 595.28 : img.width, ph = fit === 'a4' ? 841.89 : img.height;
          const page = doc.addPage([pw, ph]);
          const scale = Math.min(pw / img.width, ph / img.height);
          const w = img.width * scale, h = img.height * scale;
          page.drawImage(img, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
        }
        const bytes = await doc.save();
        PdfKit.download(bytes, 'mindox-images.pdf');
        Kit.showOut('ip-res', `<div class="kstat"><span>${ar ? 'الصفحات' : 'Pages'}</span><b>${files.length}</b></div>
          <div class="kstat"><span>${ar ? 'الحجم' : 'Size'}</span><b>${Kit.fmtBytes(bytes.length)}</b></div>`);
      } catch (e) { Kit.err('ip-res', (ar ? 'فشل: ' : 'Failed: ') + e.message); }
    };
  }
});

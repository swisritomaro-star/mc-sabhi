/* MINDOX - إضافة نص على PDF (يدعم العربية) */
ToolRegistry.register('pdf-add-text', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let file = null, n = 0;
    c.innerHTML = `
      ${Kit.btn('at-pick', '📄 ' + (ar ? 'اختيار PDF' : 'Pick a PDF'))}
      <div id="at-info"></div>
      ${Kit.area('at-t', ar ? 'النص' : 'Text', 3)}
      <div class="kgrid2">
        ${Kit.num('at-page', ar ? 'الصفحة' : 'Page', '1', 'min="1"')}
        ${Kit.num('at-size', ar ? 'حجم الخط' : 'Font size', '18')}
      </div>
      ${Kit.sel('at-pos', ar ? 'الموضع' : 'Position', [['tl', '↖'], ['tc', '↑'], ['tr', '↗'], ['cc', '●'], ['bl', '↙'], ['bc', '↓'], ['br', '↘']], 'tc')}
      ${Kit.field(ar ? 'اللون' : 'Color', '<input type="color" id="at-c" value="#d31f3c">')}
      ${Kit.btn('at-go', '✍️ ' + (ar ? 'إضافة وتنزيل' : 'Add & download'))}
      <div id="at-res"></div>`;
    document.getElementById('at-pick').onclick = async () => {
      const f = await PdfKit.pickPdf();
      if (!f.length) return;
      file = f[0];
      const js = await PdfKit.openJs(await file.arrayBuffer());
      n = js.numPages;
      document.getElementById('at-info').innerHTML = `<div class="kstat"><span>${Kit.esc(file.name)}</span><b>${n} ${ar ? 'صفحة' : 'pages'}</b></div>`;
    };
    document.getElementById('at-go').onclick = async () => {
      const text = Kit.val('at-t').trim();
      if (!file || !text) return App.toast(ar ? 'اختر ملفاً واكتب نصاً' : 'Pick a PDF and write text');
      try {
        const doc = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        const font = await PdfKit.embedFont(doc);
        const pno = Math.min(Math.max(1, Kit.numVal('at-page') || 1), n);
        const size = Kit.numVal('at-size') || 18;
        const pos = Kit.val('at-pos');
        const page = doc.getPage(pno - 1);
        const { width, height } = page.getSize();
        const hex = Kit.val('at-c');
        const color = PDFLib.rgb(parseInt(hex.slice(1, 3), 16) / 255, parseInt(hex.slice(3, 5), 16) / 255, parseInt(hex.slice(5, 7), 16) / 255);
        const lines = text.split('\n');
        lines.forEach((line, li) => {
          const label = PdfKit.shapeAr(line);
          const tw = font.widthOfTextAtSize(label, size);
          const pad = 40;
          const x = pos[0] === 'l' ? pad : pos[0] === 'r' ? width - tw - pad : (width - tw) / 2;
          let y = pos[1] === 't' ? height - pad - size : pos[1] === 'b' ? pad : height / 2;
          y -= li * size * 1.5;
          page.drawText(label, { x, y, size, font, color });
        });
        const bytes = await doc.save();
        PdfKit.download(bytes, PdfKit.base(file.name) + '-text.pdf');
        Kit.showOut('at-res', `<div class="kstat"><span>${ar ? 'أُضيف على الصفحة' : 'Added on page'}</span><b>${pno}</b></div>`);
      } catch (e) { Kit.err('at-res', (ar ? 'فشل: ' : 'Failed: ') + e.message); }
    };
  }
});

/* MINDOX - ترقيم صفحات PDF */
ToolRegistry.register('pdf-page-numbers', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.btn('pn-pick', '📄 ' + (ar ? 'اختيار PDF' : 'Pick a PDF'))}
      <div id="pn-info"></div>
      <div class="kgrid2">
        ${Kit.num('pn-start', ar ? 'يبدأ من' : 'Start at', '1')}
        ${Kit.num('pn-size', ar ? 'حجم الخط' : 'Font size', '12')}
      </div>
      ${Kit.sel('pn-pos', ar ? 'الموضع' : 'Position', [['bc', ar ? 'أسفل وسط' : 'Bottom center'], ['br', ar ? 'أسفل يمين' : 'Bottom right'], ['bl', ar ? 'أسفل يسار' : 'Bottom left'], ['tc', ar ? 'أعلى وسط' : 'Top center']])}
      ${Kit.sel('pn-fmt', ar ? 'الصيغة' : 'Format', [['n', '1, 2, 3'], ['of', ar ? 'صفحة 1 من 10' : 'Page 1 of 10']])}
      ${Kit.btn('pn-go', '#️⃣ ' + (ar ? 'ترقيم وتنزيل' : 'Number & download'))}
      <div id="pn-res"></div>`;
    let file = null;
    document.getElementById('pn-pick').onclick = async () => {
      const f = await PdfKit.pickPdf();
      if (!f.length) return;
      file = f[0];
      document.getElementById('pn-info').innerHTML = `<div class="kstat"><span>${Kit.esc(file.name)}</span><b>${Kit.fmtBytes(file.size)}</b></div>`;
    };
    document.getElementById('pn-go').onclick = async () => {
      if (!file) return App.toast(ar ? 'اختر ملفاً أولاً' : 'Pick a PDF first');
      try {
        const doc = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        const font = await PdfKit.embedFont(doc);
        const start = Kit.numVal('pn-start') || 1;
        const size = Kit.numVal('pn-size') || 12;
        const pos = Kit.val('pn-pos'), fmt = Kit.val('pn-fmt');
        const pages = doc.getPages();
        pages.forEach((p, i) => {
          const num = start + i;
          const label = fmt === 'of' ? PdfKit.shapeAr(ar ? `صفحة ${num} من ${start + pages.length - 1}` : `Page ${num} of ${start + pages.length - 1}`) : String(num);
          const { width, height } = p.getSize();
          const tw = font.widthOfTextAtSize(label, size);
          const x = pos[1] === 'c' ? (width - tw) / 2 : pos[1] === 'r' ? width - tw - 36 : 36;
          const y = pos[0] === 'b' ? 20 : height - 30;
          p.drawText(label, { x, y, size, font, color: PDFLib.rgb(0.35, 0.35, 0.4) });
        });
        const bytes = await doc.save();
        PdfKit.download(bytes, PdfKit.base(file.name) + '-numbered.pdf');
        Kit.showOut('pn-res', `<div class="kstat"><span>${ar ? 'رُقّمت' : 'Numbered'}</span><b>${pages.length} ${ar ? 'صفحة' : 'pages'}</b></div>`);
      } catch (e) { Kit.err('pn-res', (ar ? 'فشل: ' : 'Failed: ') + e.message); }
    };
  }
});

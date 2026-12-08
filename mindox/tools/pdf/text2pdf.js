/* MINDOX - تحويل نص إلى PDF (عربي كامل: تشكيل + اتجاه + أسطر) */
ToolRegistry.register('text2pdf', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.area('tp-t', ar ? 'النص' : 'Text', 10, ar ? 'اكتب أو الصق النص هنا…' : 'Write or paste text…')}
      <div class="kgrid2">
        ${Kit.num('tp-size', ar ? 'حجم الخط' : 'Font size', '14')}
        ${Kit.sel('tp-page', ar ? 'الصفحة' : 'Page', [['a4', 'A4'], ['a5', 'A5']])}
      </div>
      ${Kit.txt('tp-name', ar ? 'اسم الملف' : 'File name', 'mindox-text')}
      ${Kit.btn('tp-go', '📄 ' + (ar ? 'إنشاء PDF' : 'Create PDF'))}
      <div id="tp-res"></div>`;
    document.getElementById('tp-go').onclick = async () => {
      const text = Kit.val('tp-t');
      if (!text.trim()) return App.toast(ar ? 'اكتب نصاً أولاً' : 'Write text first');
      try {
        const doc = await PDFLib.PDFDocument.create();
        const font = await PdfKit.embedFont(doc);
        const size = Kit.numVal('tp-size') || 14;
        const [W, H] = Kit.val('tp-page') === 'a5' ? [419.53, 595.28] : [595.28, 841.89];
        const margin = 50, lineH = size * 1.7, maxW = W - margin * 2;
        /* تفاف الأسطر مع مراعاة العربية */
        const wrap = line => {
          const label = PdfKit.shapeAr(line);
          if (font.widthOfTextAtSize(label, size) <= maxW) return [label];
          const words = line.split(/\s+/);
          const out = [];
          let cur = '';
          for (const w of words) {
            const tryLine = cur ? cur + ' ' + w : w;
            if (font.widthOfTextAtSize(PdfKit.shapeAr(tryLine), size) > maxW && cur) {
              out.push(PdfKit.shapeAr(cur));
              cur = w;
            } else cur = tryLine;
          }
          if (cur) out.push(PdfKit.shapeAr(cur));
          return out;
        };
        const lines = text.split('\n').flatMap(l => l ? wrap(l) : ['']);
        let page = doc.addPage([W, H]);
        let y = H - margin;
        for (const line of lines) {
          if (y < margin + lineH) { page = doc.addPage([W, H]); y = H - margin; }
          if (line) {
            const tw = font.widthOfTextAtSize(line, size);
            page.drawText(line, { x: PdfKit._join.isAr(line) ? W - margin - tw : margin, y, size, font });
          }
          y -= lineH;
        }
        const bytes = await doc.save();
        PdfKit.download(bytes, (Kit.val('tp-name').trim() || 'mindox-text') + '.pdf');
        Kit.showOut('tp-res', `<div class="kstat"><span>${ar ? 'الصفحات' : 'Pages'}</span><b>${doc.getPageCount()}</b></div>
          <div class="kstat"><span>${ar ? 'الأسطر' : 'Lines'}</span><b>${lines.length}</b></div>`);
      } catch (e) { Kit.err('tp-res', (ar ? 'فشل: ' : 'Failed: ') + e.message); }
    };
  }
});

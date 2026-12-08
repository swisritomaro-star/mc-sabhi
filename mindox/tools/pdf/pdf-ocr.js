/* MINDOX - OCR للملفات الممسوحة: pdf.js يعرض الصفحات → tesseract محلي → نص + PDF بالنص المستخرج */
ToolRegistry.register('pdf-ocr', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="drop" id="pocr-drop">📄 ${ar ? 'اضغط لاختيار PDF ممسوح ضوئياً' : 'Tap to pick a scanned PDF'}</div>
      ${Kit.sel('pocr-lang', ar ? 'لغة النص' : 'Text language', [['ara', ar ? 'العربية' : 'Arabic'], ['eng', ar ? 'الإنجليزية' : 'English'], ['ara+eng', ar ? 'العربية + الإنجليزية' : 'Arabic + English']], ar ? 'ara' : 'eng')}
      <div class="kprog" id="pocr-prog" hidden><i style="width:0%"></i></div>
      <div class="klabel" id="pocr-status"></div>
      <div id="pocr-res"></div>`;
    c.appendChild(ctl);

    ctl.querySelector('#pocr-drop').onclick = async () => {
      const files = await PdfKit.pickPdf();
      if (!files.length) return;
      const file = files[0];
      const gen = Kit.navGen;
      const prog = ctl.querySelector('#pocr-prog');
      const bar = prog.querySelector('i');
      const status = ctl.querySelector('#pocr-status');
      const res = ctl.querySelector('#pocr-res');
      res.innerHTML = '';
      prog.hidden = false;
      bar.style.width = '0%';
      try {
        const jsDoc = await PdfKit.openJs(await file.arrayBuffer());
        const langs = Kit.val('pocr-lang');
        const pages = [];
        for (let i = 1; i <= jsDoc.numPages; i++) {
          if (gen !== Kit.navGen || !ctl.isConnected) return;
          status.textContent = (ar ? 'صفحة ' : 'Page ') + `${i}/${jsDoc.numPages}`;
          const cv = await PdfKit.renderPage(jsDoc, i, 2);
          const data = await AiKit.ocr(cv.toDataURL('image/png'), langs, p => {
            bar.style.width = Math.round(((i - 1) + p / 100) / jsDoc.numPages * 100) + '%';
          });
          pages.push(data.text.trim());
        }
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        prog.hidden = true;
        status.textContent = '';
        const full = pages.map((t, i) => (pages.length > 1 ? `— ${ar ? 'صفحة' : 'Page'} ${i + 1} —\n` : '') + t).join('\n\n');
        res.innerHTML = `
          <div class="kout glass">
            <div class="kstat"><span>${Kit.esc(file.name)}</span><b>${jsDoc.numPages} ${ar ? 'صفحة' : 'pages'}</b></div>
            <textarea class="input" id="pocr-text" rows="9" dir="auto"></textarea>
            <div class="krow" style="margin-top:8px">
              ${Kit.btn('pocr-copy', '📋 ' + (ar ? 'نسخ' : 'Copy'), 'ghost')}
              ${Kit.btn('pocr-txt', '⬇ .txt', 'ghost')}
              ${Kit.btn('pocr-pdf', '📄 ' + (ar ? 'PDF بالنص' : 'Text PDF'))}
            </div>
          </div>`;
        res.querySelector('#pocr-text').value = full;
        res.querySelector('#pocr-copy').onclick = () => { navigator.clipboard.writeText(res.querySelector('#pocr-text').value); App.toast('✓'); };
        res.querySelector('#pocr-txt').onclick = () => Kit.download(new Blob([res.querySelector('#pocr-text').value], { type: 'text/plain;charset=utf-8' }), PdfKit.base(file.name) + '-ocr.txt');
        res.querySelector('#pocr-pdf').onclick = async () => {
          const text = res.querySelector('#pocr-text').value;
          if (!text.trim()) return;
          const doc = await PDFLib.PDFDocument.create();
          const font = await PdfKit.embedFont(doc);
          const [W, H] = [595.28, 841.89], margin = 50, size = 12, lh = size * 1.8;
          const maxW = W - margin * 2;
          let page = doc.addPage([W, H]);
          let y = H - margin;
          const isAr = PdfKit._join.isAr(text);
          const wrapLine = raw => {
            const words = raw.split(/\s+/);
            const lines = [];
            let cur = '';
            for (const w of words) {
              const cand = cur ? cur + ' ' + w : w;
              if (font.widthOfTextAtSize(PdfKit.shapeAr(cand), size) > maxW && cur) { lines.push(cur); cur = w; }
              else cur = cand;
            }
            if (cur) lines.push(cur);
            return lines.length ? lines : [''];
          };
          for (const rawLine of text.split('\n')) {
            for (const ln of wrapLine(rawLine)) {
              if (y < margin) { page = doc.addPage([W, H]); y = H - margin; }
              const shaped = PdfKit.shapeAr(ln);
              const w = font.widthOfTextAtSize(shaped, size);
              page.drawText(shaped, { x: isAr ? W - margin - w : margin, y, size, font });
              y -= lh;
            }
          }
          const bytes = await doc.save();
          PdfKit.download(bytes, PdfKit.base(file.name) + '-ocr.pdf');
        };
      } catch (e) {
        if (ctl.isConnected) { prog.hidden = true; status.textContent = ''; res.innerHTML = `<div class="kout glass"><div class="kerr">⚠️ ${Kit.esc(e.message)}</div></div>`; }
      }
    };
  }
});

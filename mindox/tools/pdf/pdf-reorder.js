/* MINDOX - إعادة ترتيب صفحات PDF (اضغط الصفحات بالترتيب الجديد) */
ToolRegistry.register('pdf-reorder', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.btn('ro-pick', '📄 ' + (ar ? 'اختيار PDF' : 'Pick a PDF'))}
      <div id="ro-grid"></div>
      <div class="krow">${Kit.btn('ro-reset', '↺ ' + (ar ? 'إعادة' : 'Reset'), 'ghost')}${Kit.btn('ro-go', '🔀 ' + (ar ? 'ترتيب وتنزيل' : 'Reorder & download'))}</div>
      <div id="ro-res"></div>`;
    let file = null, n = 0;
    let order = [];
    document.getElementById('ro-pick').onclick = async () => {
      const f = await PdfKit.pickPdf();
      if (!f.length) return;
      file = f[0];
      order = [];
      const grid = document.getElementById('ro-grid');
      grid.innerHTML = `<div class="knote">${ar ? 'اضغط الصفحات بالترتيب الذي تريده (1 = الأولى في الملف الجديد)' : 'Tap pages in the order you want (1 = first in new file)'}</div>`;
      const js = await PdfKit.openJs(await file.arrayBuffer());
      n = js.numPages;
      await PdfKit.pageGrid(grid, js, { onPick: (i, cell) => {
        const at = order.indexOf(i);
        if (at >= 0) { order.splice(at, 1); cell.classList.remove('sel'); cell.querySelector('.pdf-lab').textContent = i; }
        else {
          order.push(i);
          cell.classList.add('sel');
          cell.querySelector('.pdf-lab').textContent = i + ' → ' + order.length;
        }
      }});
    };
    document.getElementById('ro-reset').onclick = () => {
      order = [];
      document.querySelectorAll('#ro-grid .pdf-cell').forEach(cell => {
        cell.classList.remove('sel');
        cell.querySelector('.pdf-lab').textContent = cell.dataset.page;
      });
    };
    document.getElementById('ro-go').onclick = async () => {
      if (!file) return App.toast(ar ? 'اختر ملفاً أولاً' : 'Pick a PDF first');
      if (order.length !== n) return App.toast(ar ? `رتّب كل الصفحات (${order.length}/${n})` : `Order all pages (${order.length}/${n})`);
      try {
        const src = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        const out = await PDFLib.PDFDocument.create();
        (await out.copyPages(src, order.map(i => i - 1))).forEach(p => out.addPage(p));
        const bytes = await out.save();
        PdfKit.download(bytes, PdfKit.base(file.name) + '-reordered.pdf');
        Kit.showOut('ro-res', `<div class="kstat"><span>${ar ? 'الترتيب الجديد' : 'New order'}</span><b dir="ltr">${order.join(', ')}</b></div>`);
      } catch (e) { Kit.err('ro-res', (ar ? 'فشل: ' : 'Failed: ') + e.message); }
    };
  }
});

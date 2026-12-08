/* MINDOX - حذف صفحات من PDF (اضغط الصفحات المراد حذفها) */
ToolRegistry.register('pdf-delete-pages', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.btn('pd-pick', '📄 ' + (ar ? 'اختيار PDF' : 'Pick a PDF'))}
      <div id="pd-grid"></div>
      ${Kit.btn('pd-go', '🗑 ' + (ar ? 'حذف المحدد وتنزيل' : 'Delete marked & download'))}
      <div id="pd-res"></div>`;
    let file = null;
    const del = new Set();
    document.getElementById('pd-pick').onclick = async () => {
      const f = await PdfKit.pickPdf();
      if (!f.length) return;
      file = f[0];
      del.clear();
      const grid = document.getElementById('pd-grid');
      grid.innerHTML = `<div class="knote">${ar ? 'اضغط الصفحات التي تريد حذفها (تُظلَّل بالأحمر)' : 'Tap pages to delete (marked red)'}</div>`;
      const js = await PdfKit.openJs(await file.arrayBuffer());
      await PdfKit.pageGrid(grid, js, { onPick: (i, cell) => {
        if (del.has(i)) { del.delete(i); cell.classList.remove('sel'); }
        else { del.add(i); cell.classList.add('sel'); }
      }});
    };
    document.getElementById('pd-go').onclick = async () => {
      if (!file || !del.size) return App.toast(ar ? 'حدد صفحات أولاً' : 'Mark pages first');
      try {
        const src = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        const keep = src.getPageIndices().filter(i => !del.has(i + 1));
        if (!keep.length) return Kit.err('pd-res', ar ? 'لا يمكن حذف كل الصفحات' : 'Cannot delete all pages');
        const out = await PDFLib.PDFDocument.create();
        (await out.copyPages(src, keep)).forEach(p => out.addPage(p));
        const bytes = await out.save();
        PdfKit.download(bytes, PdfKit.base(file.name) + '-trimmed.pdf');
        Kit.showOut('pd-res', `<div class="kstat"><span>${ar ? 'حُذفت' : 'Deleted'}</span><b>${del.size}</b></div>
          <div class="kstat"><span>${ar ? 'بقيت' : 'Remaining'}</span><b>${keep.length}</b></div>`);
      } catch (e) { Kit.err('pd-res', (ar ? 'فشل: ' : 'Failed: ') + e.message); }
    };
  }
});

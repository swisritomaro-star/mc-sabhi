/* MINDOX - دمج ملفات PDF */
ToolRegistry.register('pdf-merge', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let files = [];
    c.innerHTML = `
      ${Kit.btn('pm-pick', '📂 ' + (ar ? 'اختيار ملفات PDF' : 'Pick PDFs'))}
      <div id="pm-list"></div>
      ${Kit.btn('pm-go', '🔗 ' + (ar ? 'دمج وتنزيل' : 'Merge & download'))}
      <div id="pm-prog"></div><div id="pm-res"></div>`;
    document.getElementById('pm-pick').onclick = async () => {
      files = files.concat(await PdfKit.pickPdf(true));
      document.getElementById('pm-list').innerHTML = files.map(f =>
        `<div class="kstat"><span>${Kit.esc(f.name)}</span><b>${Kit.fmtBytes(f.size)}</b></div>`).join('');
    };
    document.getElementById('pm-go').onclick = async () => {
      if (files.length < 2) return App.toast(ar ? 'اختر ملفين على الأقل' : 'Pick at least 2 PDFs');
      const prog = document.getElementById('pm-prog');
      try {
        const out = await PDFLib.PDFDocument.create();
        let total = 0;
        for (let i = 0; i < files.length; i++) {
          prog.innerHTML = `<div class="kprog"><i style="width:${Math.round(i / files.length * 100)}%"></i></div>`;
          const src = await PDFLib.PDFDocument.load(await files[i].arrayBuffer(), { ignoreEncryption: true });
          (await out.copyPages(src, src.getPageIndices())).forEach(p => out.addPage(p));
          total += src.getPageCount();
        }
        const bytes = await out.save();
        prog.innerHTML = '';
        PdfKit.download(bytes, 'mindox-merged.pdf');
        Kit.showOut('pm-res', `<div class="kstat"><span>${ar ? 'الصفحات' : 'Pages'}</span><b>${total}</b></div>
          <div class="kstat"><span>${ar ? 'الحجم' : 'Size'}</span><b>${Kit.fmtBytes(bytes.length)}</b></div>`);
      } catch (e) { prog.innerHTML = ''; Kit.err('pm-res', (ar ? 'فشل الدمج: ' : 'Merge failed: ') + e.message); }
    };
  }
});

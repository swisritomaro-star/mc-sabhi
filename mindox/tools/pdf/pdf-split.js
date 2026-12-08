/* MINDOX - تقسيم PDF إلى صفحات منفصلة (ZIP) */
ToolRegistry.register('pdf-split', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.btn('ps-pick', '📄 ' + (ar ? 'اختيار PDF' : 'Pick a PDF'))}
      <div id="ps-info"></div>
      ${Kit.btn('ps-go', '✂️ ' + (ar ? 'تقسيم كل صفحة إلى ملف' : 'Split every page'))}
      <div id="ps-prog"></div><div id="ps-res"></div>`;
    let file = null, n = 0;
    document.getElementById('ps-pick').onclick = async () => {
      const f = await PdfKit.pickPdf();
      if (!f.length) return;
      file = f[0];
      const js = await PdfKit.openJs(await file.arrayBuffer());
      n = js.numPages;
      document.getElementById('ps-info').innerHTML = `<div class="kstat"><span>${Kit.esc(file.name)}</span><b>${n} ${ar ? 'صفحة' : 'pages'}</b></div>`;
    };
    document.getElementById('ps-go').onclick = async () => {
      if (!file) return App.toast(ar ? 'اختر ملفاً أولاً' : 'Pick a PDF first');
      const prog = document.getElementById('ps-prog');
      try {
        const src = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        const zip = new JSZip();
        for (let i = 0; i < src.getPageCount(); i++) {
          prog.innerHTML = `<div class="kprog"><i style="width:${Math.round(i / src.getPageCount() * 100)}%"></i></div>`;
          const one = await PDFLib.PDFDocument.create();
          const [p] = await one.copyPages(src, [i]);
          one.addPage(p);
          zip.file(`${PdfKit.base(file.name)}-p${i + 1}.pdf`, await one.save());
        }
        const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });
        prog.innerHTML = '';
        Kit.download(blob, PdfKit.base(file.name) + '-split.zip');
        Kit.showOut('ps-res', `<div class="kstat"><span>${ar ? 'الملفات' : 'Files'}</span><b>${n} PDF</b></div>`);
      } catch (e) { prog.innerHTML = ''; Kit.err('ps-res', (ar ? 'فشل: ' : 'Failed: ') + e.message); }
    };
  }
});

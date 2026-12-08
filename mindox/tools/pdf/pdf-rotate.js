/* MINDOX - تدوير صفحات PDF */
ToolRegistry.register('pdf-rotate', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.btn('pr-pick', '📄 ' + (ar ? 'اختيار PDF' : 'Pick a PDF'))}
      <div id="pr-info"></div>
      ${Kit.sel('pr-a', ar ? 'الزاوية' : 'Angle', [['90', '90° ⟳'], ['180', '180°'], ['270', '270° ⟲']])}
      ${Kit.btn('pr-go', I18n.t('run'))}
      <div id="pr-res"></div>`;
    let file = null;
    document.getElementById('pr-pick').onclick = async () => {
      const f = await PdfKit.pickPdf();
      if (!f.length) return;
      file = f[0];
      document.getElementById('pr-info').innerHTML = `<div class="kstat"><span>${Kit.esc(file.name)}</span><b>${Kit.fmtBytes(file.size)}</b></div>`;
    };
    document.getElementById('pr-go').onclick = async () => {
      if (!file) return App.toast(ar ? 'اختر ملفاً أولاً' : 'Pick a PDF first');
      try {
        const doc = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        const ang = +Kit.val('pr-a');
        doc.getPages().forEach(p => p.setRotation(PDFLib.degrees((p.getRotation().angle + ang) % 360)));
        const bytes = await doc.save();
        PdfKit.download(bytes, PdfKit.base(file.name) + `-rot${ang}.pdf`);
        Kit.showOut('pr-res', `<div class="kstat"><span>${ar ? 'تدوير' : 'Rotated'}</span><b>${ang}° · ${doc.getPageCount()} ${ar ? 'صفحة' : 'pages'}</b></div>`);
      } catch (e) { Kit.err('pr-res', (ar ? 'فشل: ' : 'Failed: ') + e.message); }
    };
  }
});

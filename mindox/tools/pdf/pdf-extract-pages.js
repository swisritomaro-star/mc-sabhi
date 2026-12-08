/* MINDOX - استخراج صفحات محددة (مثال: 1-3,5) */
ToolRegistry.register('pdf-extract-pages', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.btn('pe-pick', '📄 ' + (ar ? 'اختيار PDF' : 'Pick a PDF'))}
      <div id="pe-info"></div>
      ${Kit.txt('pe-r', ar ? 'الصفحات (مثال: 1-3,5)' : 'Pages (e.g. 1-3,5)', '1')}
      ${Kit.btn('pe-go', '📤 ' + (ar ? 'استخراج وتنزيل' : 'Extract & download'))}
      <div id="pe-res"></div>`;
    let file = null, n = 0;
    document.getElementById('pe-pick').onclick = async () => {
      const f = await PdfKit.pickPdf();
      if (!f.length) return;
      file = f[0];
      const js = await PdfKit.openJs(await file.arrayBuffer());
      n = js.numPages;
      document.getElementById('pe-info').innerHTML = `<div class="kstat"><span>${Kit.esc(file.name)}</span><b>${n} ${ar ? 'صفحة' : 'pages'}</b></div>`;
    };
    function parseRanges(s, max) {
      const pages = new Set();
      for (const part of s.split(',')) {
        const m = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
        if (!m) throw new Error(part);
        const a = +m[1], b = m[2] ? +m[2] : a;
        if (a < 1 || b > max || a > b) throw new Error(part + ' (1-' + max + ')');
        for (let i = a; i <= b; i++) pages.add(i - 1);
      }
      return [...pages].sort((x, y) => x - y);
    }
    document.getElementById('pe-go').onclick = async () => {
      if (!file) return App.toast(ar ? 'اختر ملفاً أولاً' : 'Pick a PDF first');
      try {
        const pages = parseRanges(Kit.val('pe-r'), n);
        const src = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        const out = await PDFLib.PDFDocument.create();
        (await out.copyPages(src, pages)).forEach(p => out.addPage(p));
        const bytes = await out.save();
        PdfKit.download(bytes, PdfKit.base(file.name) + '-pages.pdf');
        Kit.showOut('pe-res', `<div class="kstat"><span>${ar ? 'استُخرجت' : 'Extracted'}</span><b>${pages.length} ${ar ? 'صفحة' : 'pages'}</b></div>`);
      } catch (e) { Kit.err('pe-res', (ar ? 'صيغة غير صالحة: ' : 'Invalid: ') + e.message); }
    };
  }
});

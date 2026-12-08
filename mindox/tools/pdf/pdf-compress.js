/* MINDOX - ضغط PDF (إعادة رسم الصفحات كصور بجودة أقل — ملاحظة صادقة: النص يصبح صورة) */
ToolRegistry.register('pdf-compress', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let file = null;
    c.innerHTML = `
      ${Kit.btn('pc-pick', '📄 ' + (ar ? 'اختيار PDF' : 'Pick a PDF'))}
      <div id="pc-info"></div>
      ${Kit.field(ar ? 'الجودة %' : 'Quality %', '<input type="range" id="pc-q" min="30" max="90" value="60" style="width:100%"><div style="text-align:center;font-size:13px;color:var(--text-dim)"><b id="pc-qv" style="color:var(--accent2)">60%</b></div>')}
      ${Kit.sel('pc-r', ar ? 'الدقة' : 'Resolution', [['1.5', ar ? 'متوسطة (أصغر حجم)' : 'Medium (smallest)'], ['2', ar ? 'عالية' : 'High'], ['1', ar ? 'منخفضة جداً' : 'Very low']])}
      <div class="knote">⚠️ ${ar ? 'الضغط الحقيقي للـ PDF يعني تحويل الصفحات إلى صور — النص لن يبقى قابلاً للتحديد أو النسخ' : 'Real PDF compression rasterizes pages — text will no longer be selectable'}</div>
      ${Kit.btn('pc-go', '🗜 ' + (ar ? 'ضغط وتنزيل' : 'Compress & download'))}
      <div id="pc-prog"></div><div id="pc-res"></div>`;
    document.getElementById('pc-q').oninput = e => document.getElementById('pc-qv').textContent = e.target.value + '%';
    document.getElementById('pc-pick').onclick = async () => {
      const f = await PdfKit.pickPdf();
      if (!f.length) return;
      file = f[0];
      document.getElementById('pc-info').innerHTML = `<div class="kstat"><span>${Kit.esc(file.name)}</span><b>${Kit.fmtBytes(file.size)}</b></div>`;
    };
    document.getElementById('pc-go').onclick = async () => {
      if (!file) return App.toast(ar ? 'اختر ملفاً أولاً' : 'Pick a PDF first');
      const prog = document.getElementById('pc-prog');
      try {
        const js = await PdfKit.openJs(await file.arrayBuffer());
        const q = +Kit.val('pc-q') / 100, scale = +Kit.val('pc-r');
        const out = await PDFLib.PDFDocument.create();
        for (let i = 1; i <= js.numPages; i++) {
          prog.innerHTML = `<div class="kprog"><i style="width:${Math.round(i / js.numPages * 100)}%"></i></div>
            <div class="knote" style="text-align:center">${i}/${js.numPages}</div>`;
          const cv = await PdfKit.renderPage(js, i, scale);
          const blob = await Kit.canvasToBlob(cv, 'image/jpeg', q);
          const img = await out.embedJpg(await blob.arrayBuffer());
          const page = out.addPage([img.width / scale, img.height / scale]);
          page.drawImage(img, { x: 0, y: 0, width: img.width / scale, height: img.height / scale });
        }
        const bytes = await out.save();
        prog.innerHTML = '';
        PdfKit.download(bytes, PdfKit.base(file.name) + '-small.pdf');
        const pct = Math.max(0, Math.round((1 - bytes.length / file.size) * 100));
        Kit.showOut('pc-res', `<div class="kstat"><span>${ar ? 'قبل' : 'Before'}</span><b>${Kit.fmtBytes(file.size)}</b></div>
          <div class="kstat"><span>${ar ? 'بعد' : 'After'}</span><b style="color:var(--accent2)">${Kit.fmtBytes(bytes.length)} (${pct > 0 ? '−' + pct + '%' : '+' + (-pct) + '%'})</b></div>`);
      } catch (e) { prog.innerHTML = ''; Kit.err('pc-res', (ar ? 'فشل: ' : 'Failed: ') + e.message); }
    };
  }
});

/* MINDOX - توقيع PDF بالرسم */
ToolRegistry.register('pdf-sign', {
  render(c) {
    const ar = I18n.lang === 'ar';
    let file = null, n = 0, hasInk = false;
    c.innerHTML = `
      ${Kit.btn('sg-pick', '📄 ' + (ar ? 'اختيار PDF' : 'Pick a PDF'))}
      <div id="sg-info"></div>
      <div class="klabel">${ar ? 'وقّع هنا بإصبعك' : 'Sign here with your finger'}</div>
      <canvas id="sg-pad" width="600" height="220" style="width:100%;height:auto;background:#fff;border-radius:14px;touch-action:none"></canvas>
      <div class="krow" style="margin-top:6px">${Kit.btn('sg-clear', '🧽 ' + (ar ? 'مسح' : 'Clear'), 'ghost')}</div>
      <div class="kgrid2">
        ${Kit.num('sg-page', ar ? 'الصفحة' : 'Page', '1', 'min="1"')}
        ${Kit.num('sg-size', ar ? 'حجم التوقيع %' : 'Signature size %', '25', 'min="10" max="80"')}
      </div>
      ${Kit.sel('sg-pos', ar ? 'الموضع' : 'Position', [['bl', '↙'], ['bc', '↓'], ['br', '↘'], ['cc', '●']], 'br')}
      ${Kit.btn('sg-go', '✍️ ' + (ar ? 'توقيع وتنزيل' : 'Sign & download'))}
      <div id="sg-res"></div>`;
    const pad = document.getElementById('sg-pad');
    const ctx = pad.getContext('2d');
    ctx.strokeStyle = '#1a1a2e'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    let drawing = false;
    const pos = e => {
      const r = pad.getBoundingClientRect();
      const t = e.touches ? e.touches[0] : e;
      return [(t.clientX - r.left) * pad.width / r.width, (t.clientY - r.top) * pad.height / r.height];
    };
    const start = e => { drawing = true; hasInk = true; ctx.beginPath(); ctx.moveTo(...pos(e)); e.preventDefault(); };
    const move = e => { if (!drawing) return; ctx.lineTo(...pos(e)); ctx.stroke(); e.preventDefault(); };
    const end = () => { drawing = false; };
    pad.addEventListener('pointerdown', start);
    pad.addEventListener('pointermove', move);
    pad.addEventListener('pointerup', end);
    pad.addEventListener('pointerleave', end);
    document.getElementById('sg-clear').onclick = () => { ctx.clearRect(0, 0, pad.width, pad.height); hasInk = false; };
    document.getElementById('sg-pick').onclick = async () => {
      const f = await PdfKit.pickPdf();
      if (!f.length) return;
      file = f[0];
      const js = await PdfKit.openJs(await file.arrayBuffer());
      n = js.numPages;
      document.getElementById('sg-info').innerHTML = `<div class="kstat"><span>${Kit.esc(file.name)}</span><b>${n} ${ar ? 'صفحة' : 'pages'}</b></div>`;
    };
    document.getElementById('sg-go').onclick = async () => {
      if (!file || !hasInk) return App.toast(ar ? 'اختر ملفاً ووقّع أولاً' : 'Pick a PDF and sign first');
      try {
        const doc = await PDFLib.PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
        const png = await Kit.canvasToBlob(pad, 'image/png');
        const img = await doc.embedPng(await png.arrayBuffer());
        const pno = Math.min(Math.max(1, Kit.numVal('sg-page') || 1), n);
        const page = doc.getPage(pno - 1);
        const { width, height } = page.getSize();
        const w = width * (Kit.numVal('sg-size') || 25) / 100;
        const h = w * pad.height / pad.width;
        const pos = Kit.val('sg-pos');
        const padm = 40;
        const x = pos[0] === 'l' ? padm : pos[0] === 'r' ? width - w - padm : (width - w) / 2;
        const y = pos[1] === 'b' ? padm : pos[1] === 't' ? height - h - padm : (height - h) / 2;
        page.drawImage(img, { x, y, width: w, height: h });
        const bytes = await doc.save();
        PdfKit.download(bytes, PdfKit.base(file.name) + '-signed.pdf');
        Kit.showOut('sg-res', `<div class="kstat"><span>${ar ? 'وُقّع الصفحة' : 'Signed page'}</span><b>${pno}</b></div>`);
      } catch (e) { Kit.err('sg-res', (ar ? 'فشل: ' : 'Failed: ') + e.message); }
    };
  }
});

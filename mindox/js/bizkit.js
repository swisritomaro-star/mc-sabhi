/* MINDOX - BizKit: توليد مستندات تجارية PDF (عربي/لاتيني) + سجل محلي */
const BizKit = {
  KEY: 'mindox-biz-records',
  records() { try { return JSON.parse(localStorage.getItem(this.KEY) || '[]'); } catch (e) { return []; } },
  addRecord(rec) {
    const l = this.records();
    l.unshift({ ...rec, at: new Date().toISOString() });
    localStorage.setItem(this.KEY, JSON.stringify(l.slice(0, 200)));
  },

  /* مستند PDF: { title, meta:[[label,value]], table:{cols:[..], rows:[[..]]}, totals:[[label,value]], notes, filename } */
  async docPdf({ title, meta = [], table = null, totals = [], notes = '', filename = 'mindox-doc.pdf' }) {
    const ar = I18n.lang === 'ar';
    const doc = await PDFLib.PDFDocument.create();
    const font = await PdfKit.embedFont(doc);
    const [W, H] = [595.28, 841.89];
    const margin = 50;
    let page = doc.addPage([W, H]);
    let y = H - margin;
    const shape = s => PdfKit.shapeAr(String(s));
    const width = (s, size) => font.widthOfTextAtSize(shape(s), size);
    const line = (s, size, opts = {}) => {
      if (y < margin + 24) { page = doc.addPage([W, H]); y = H - margin; }
      const shaped = shape(s);
      const w = font.widthOfTextAtSize(shaped, size);
      let x = margin;
      if (opts.center) x = (W - w) / 2;
      else if (ar || opts.right) x = W - margin - w;
      page.drawText(shaped, { x, y, size, font, color: opts.color });
      y -= size * 1.7;
    };
    const rgb = (r, g, b) => PDFLib.rgb(r / 255, g / 255, b / 255);
    const cyan = rgb(56, 189, 248), gray = rgb(120, 130, 145);

    /* الترويسة */
    line('MINDOX', 10, { color: gray });
    line(title, 20, { center: true, color: cyan });
    y -= 6;
    page.drawLine({ start: { x: margin, y }, end: { x: W - margin, y }, thickness: 1, color: cyan });
    y -= 18;

    for (const [k, v] of meta) {
      const s = `${k}: ${v}`;
      line(s, 11);
    }
    y -= 8;

    if (table && table.rows.length) {
      const n = table.cols.length;
      const colW = (W - margin * 2) / n;
      const drawRow = (row, isHeader) => {
        if (y < margin + 30) { page = doc.addPage([W, H]); y = H - margin; }
        row.forEach((cell, i) => {
          const s = shape(cell);
          const size = isHeader ? 11 : 10;
          const w = font.widthOfTextAtSize(s, size);
          /* العمود الأول يمين (ar) أو يسار (en)، الباقي بمحاذاة الحافة البعيدة */
          let x;
          if (ar) x = W - margin - i * colW - Math.min(w, colW - 6);
          else x = margin + i * colW;
          if (!ar && i > 0) x = margin + i * colW + (colW - w - 6);
          if (ar && i > 0) x = W - margin - i * colW - Math.min(w, colW - 6);
          page.drawText(s, { x, y, size, font, color: isHeader ? cyan : undefined });
        });
        y -= isHeader ? 20 : 16;
        if (isHeader) {
          page.drawLine({ start: { x: margin, y: y + 6 }, end: { x: W - margin, y: y + 6 }, thickness: 0.5, color: gray });
        }
      };
      drawRow(table.cols, true);
      for (const r of table.rows) drawRow(r, false);
      y -= 6;
    }

    page.drawLine({ start: { x: margin, y }, end: { x: W - margin, y }, thickness: 0.5, color: gray });
    y -= 14;
    for (const [k, v] of totals) line(`${k}: ${v}`, 12);
    if (notes) { y -= 8; line(notes, 9, { color: gray }); }
    line(new Date().toLocaleDateString(ar ? 'ar-MA' : 'en-GB'), 8, { center: true, color: gray });
    return await doc.save();
  },

  async downloadDoc(spec) {
    const bytes = await this.docPdf(spec);
    PdfKit.download(bytes, spec.filename || 'mindox-doc.pdf');
    return bytes;
  }
};

/* BizUI: نموذج فاتورة/عرض سعر موحّد مع صفوف أصناف ديناميكية */
const BizUI = {
  docForm(c, { prefix, kind, titleAr, titleEn, noLabel }) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="kgrid2">
        ${Kit.txt(prefix + '-seller', ar ? 'البائع / من' : 'Seller / from', '')}
        ${Kit.txt(prefix + '-client', ar ? 'الزبون / إلى' : 'Client / to', '')}
      </div>
      <div class="kgrid2">
        ${Kit.txt(prefix + '-no', ar ? noLabel[0] : noLabel[1], '1', 'dir="ltr"')}
        ${Kit.txt(prefix + '-cur', ar ? 'العملة' : 'Currency', ar ? 'درهم' : 'MAD')}
      </div>
      <div class="klabel">${ar ? 'الأصناف: وصف، كمية، سعر — في كل سطر' : 'Items: description, qty, price — one per line'}</div>
      <textarea class="input" id="${prefix}-items" rows="6" dir="${ar ? 'rtl' : 'ltr'}" placeholder="${ar ? 'تصميم شعار، 1، 500\nاستضافة سنة، 1، 800' : 'Logo design, 1, 500\nHosting 1 year, 1, 800'}"></textarea>
      ${Kit.num(prefix + '-tax', ar ? 'الضريبة ٪' : 'Tax %', '0', 'step="any" min="0"')}
      ${Kit.btn(prefix + '-go', '📄 ' + (ar ? 'إنشاء PDF' : 'Create PDF'))}
      <div id="${prefix}-res"></div>`;
    c.appendChild(ctl);
    const parse = () => Kit.val(prefix + '-items').split('\n')
      .map(l => { const p = l.split('،').length > 1 ? l.split('،') : l.split(','); return p.map(x => x.trim()); })
      .filter(p => p[0] && p.length >= 3 && !isNaN(parseFloat(p[p.length - 2])) && !isNaN(parseFloat(p[p.length - 1])))
      .map(p => ({ desc: p.slice(0, -2).join('، '), qty: parseFloat(p[p.length - 2]), price: parseFloat(p[p.length - 1]) }));
    ctl.querySelector('#' + prefix + '-go').onclick = async () => {
      const items = parse();
      if (!items.length) return Kit.err(prefix + '-res', ar ? 'أدخل صنفاً واحداً على الأقل: وصف، كمية، سعر' : 'Enter at least one item: description, qty, price');
      const gen = Kit.navGen;
      const cur = Kit.val(prefix + '-cur').trim() || (ar ? 'درهم' : 'MAD');
      const taxRate = Kit.numVal(prefix + '-tax') || 0;
      const sub = items.reduce((s, i) => s + i.qty * i.price, 0);
      const tax = sub * taxRate / 100;
      const total = sub + tax;
      try {
        const bytes = await BizKit.downloadDoc({
          title: ar ? titleAr : titleEn,
          meta: [
            [ar ? noLabel[0] : noLabel[1], Kit.val(prefix + '-no') || '1'],
            [ar ? 'التاريخ' : 'Date', new Date().toLocaleDateString(ar ? 'ar-MA' : 'en-GB')],
            [ar ? 'من' : 'From', Kit.val(prefix + '-seller') || '—'],
            [ar ? 'إلى' : 'To', Kit.val(prefix + '-client') || '—']
          ],
          table: {
            cols: ar ? ['الصنف', 'الكمية', 'السعر', 'المجموع'] : ['Item', 'Qty', 'Price', 'Total'],
            rows: items.map(i => [i.desc, String(i.qty), i.price.toFixed(2), (i.qty * i.price).toFixed(2)])
          },
          totals: [
            [ar ? 'المجموع الفرعي' : 'Subtotal', `${sub.toFixed(2)} ${cur}`],
            [ar ? `الضريبة (${taxRate}%)` : `Tax (${taxRate}%)`, `${tax.toFixed(2)} ${cur}`],
            [ar ? 'الإجمالي' : 'TOTAL', `${total.toFixed(2)} ${cur}`]
          ],
          filename: `${kind}-${Kit.val(prefix + '-no') || '1'}.pdf`
        });
        if (gen !== Kit.navGen || !ctl.isConnected) return;
        BizKit.addRecord({ kind, no: Kit.val(prefix + '-no'), total, currency: cur });
        Kit.showOut(prefix + '-res', `<div class="kout glass">
          <div class="kstat"><span>${ar ? 'الإجمالي' : 'Total'}</span><b dir="ltr">${total.toFixed(2)} ${cur}</b></div>
          <div class="kstat"><span>PDF</span><b>✓ ${bytes.length} B</b></div></div>`);
      } catch (e) { if (ctl.isConnected) Kit.err(prefix + '-res', (ar ? 'فشل: ' : 'Failed: ') + e.message); }
    };
  }
};

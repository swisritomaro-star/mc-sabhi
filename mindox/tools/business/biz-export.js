/* MINDOX - تصدير/استيراد بيانات الأعمال (منتجات + سجل المستندات) */
ToolRegistry.register('biz-export', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div id="bex-stats"></div>
      <div class="krow">
        ${Kit.btn('bex-json', '⬇ JSON')}
        ${Kit.btn('bex-csv', '⬇ CSV (' + (ar ? 'منتجات' : 'products') + ')', 'ghost')}
        ${Kit.btn('bex-imp', '⬆ ' + (ar ? 'استيراد JSON' : 'Import JSON'), 'ghost')}
      </div>
      <div id="bex-res"></div>`;
    c.appendChild(ctl);
    const products = () => { try { return JSON.parse(localStorage.getItem('mindox-products') || '[]'); } catch (e) { return []; } };
    const stats = () => {
      const recs = BizKit.records(), prods = products();
      ctl.querySelector('#bex-stats').innerHTML = `<div class="kout glass">
        <div class="kstat"><span>${ar ? 'المنتجات المحفوظة' : 'Saved products'}</span><b>${prods.length}</b></div>
        <div class="kstat"><span>${ar ? 'المستندات المسجلة' : 'Recorded documents'}</span><b>${recs.length}</b></div></div>`;
    };
    ctl.querySelector('#bex-json').onclick = () => {
      const data = { app: 'MINDOX', exported: new Date().toISOString(), products: products(), documents: BizKit.records() };
      Kit.download(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), 'mindox-business-backup.json');
      Kit.showOut('bex-res', `<div class="kout glass"><div class="kstat"><span>JSON</span><b>✓</b></div></div>`);
    };
    ctl.querySelector('#bex-csv').onclick = () => {
      const l = products();
      if (!l.length) return Kit.err('bex-res', ar ? 'لا منتجات للتصدير' : 'No products to export');
      const csv = '﻿name,price,qty\n' + l.map(p => `"${String(p.name).replace(/"/g, '""')}",${p.price},${p.qty}`).join('\n');
      Kit.download(new Blob([csv], { type: 'text/csv' }), 'mindox-products.csv');
    };
    ctl.querySelector('#bex-imp').onclick = async () => {
      const files = await Kit.openFiles('application/json,.json', false);
      if (!files || !files.length) return;
      try {
        const j = JSON.parse(await files[0].text());
        if (Array.isArray(j.products)) localStorage.setItem('mindox-products', JSON.stringify(j.products));
        if (Array.isArray(j.documents)) localStorage.setItem(BizKit.KEY, JSON.stringify(j.documents));
        Kit.showOut('bex-res', `<div class="kout glass"><div class="kstat"><span>${ar ? 'استُورد' : 'Imported'}</span><b>✓ ${(j.products || []).length} ${ar ? 'منتجات' : 'products'}</b></div></div>`);
        stats();
      } catch (e) { Kit.err('bex-res', ar ? 'ملف غير صالح' : 'Invalid file'); }
    };
    stats();
  }
});

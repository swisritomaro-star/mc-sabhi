/* MINDOX - قائمة منتجات محفوظة محلياً مع تصدير CSV */
ToolRegistry.register('biz-product-list', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const KEY = 'mindox-products';
    const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
    const write = l => localStorage.setItem(KEY, JSON.stringify(l));
    const ctl = document.createElement('div');
    ctl.className = 'tool-body';
    ctl.innerHTML = `
      <div class="kgrid2">
        ${Kit.txt('bpl-n', ar ? 'المنتج' : 'Product', '')}
        ${Kit.num('bpl-p', ar ? 'السعر' : 'Price', '', 'step="any" min="0"')}
      </div>
      ${Kit.num('bpl-q', ar ? 'الكمية' : 'Qty', '1', 'min="0" step="any"')}
      <div class="krow">
        ${Kit.btn('bpl-add', '➕ ' + (ar ? 'أضف' : 'Add'))}
        ${Kit.btn('bpl-csv', '⬇ CSV', 'ghost')}
        ${Kit.btn('bpl-clr', '🗑', 'ghost')}
      </div>
      <div id="bpl-list"></div>`;
    c.appendChild(ctl);
    const render = () => {
      const l = read();
      const total = l.reduce((s, p) => s + p.price * p.qty, 0);
      ctl.querySelector('#bpl-list').innerHTML = l.length
        ? `<div class="kout glass">` + l.map((p, i) =>
          `<div class="kstat"><span>${Kit.esc(p.name)} ×${p.qty}</span><b dir="ltr">${(p.price * p.qty).toFixed(2)} <a href="#" data-del="${i}" style="color:#f87171">✕</a></b></div>`).join('') +
          `<div class="kstat"><span>${ar ? 'الإجمالي' : 'Total'}</span><b dir="ltr">${total.toFixed(2)}</b></div></div>`
        : `<div class="klabel">${ar ? 'لا منتجات بعد' : 'No products yet'}</div>`;
      ctl.querySelectorAll('[data-del]').forEach(a => a.onclick = e => {
        e.preventDefault();
        const l2 = read(); l2.splice(+a.dataset.del, 1); write(l2); render();
      });
    };
    ctl.querySelector('#bpl-add').onclick = () => {
      const name = Kit.val('bpl-n').trim(), price = Kit.numVal('bpl-p'), qty = Kit.numVal('bpl-q') || 1;
      if (!name || price == null) return App.toast(ar ? 'أدخل الاسم والسعر' : 'Enter name and price');
      const l = read(); l.unshift({ name, price, qty }); write(l);
      ctl.querySelector('#bpl-n').value = ''; ctl.querySelector('#bpl-p').value = '';
      render();
    };
    ctl.querySelector('#bpl-csv').onclick = () => {
      const l = read();
      if (!l.length) return App.toast(ar ? 'لا منتجات' : 'No products');
      const csv = '﻿name,price,qty,total\n' + l.map(p => `"${p.name.replace(/"/g, '""')}",${p.price},${p.qty},${(p.price * p.qty).toFixed(2)}`).join('\n');
      Kit.download(new Blob([csv], { type: 'text/csv' }), 'mindox-products.csv');
    };
    ctl.querySelector('#bpl-clr').onclick = () => { write([]); render(); };
    render();
  }
});

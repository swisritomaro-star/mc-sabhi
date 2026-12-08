/* MINDOX - محوّل العملات (جدول أسعار قابل للتعديل، يعمل دون إنترنت) */
ToolRegistry.register('calc-currency', {
  render(c) {
    const ar = I18n.lang === 'ar';
    const saved = MindoxStorage.get('fx') || {};
    const DEF = { MAD: 1, USD: 10.05, EUR: 10.9, GBP: 12.7, SAR: 2.68, AED: 2.74, DZD: 0.075, CAD: 7.2, TRY: 0.29, CNY: 1.38 };
    const rates = Object.assign({}, DEF, saved);
    const keys = Object.keys(rates);
    const opts = keys.map(k => [k, k]);
    c.innerHTML = `
      <div class="kbadge">${ar ? 'أسعار تقريبية محفوظة محلياً — عدّلها حسب السوق' : I18n.lang === 'fr' ? 'Taux approximatifs, modifiables' : 'Approximate offline rates, editable'}</div>
      ${Kit.num('cr-v', I18n.t('value'), '100')}
      <div class="kgrid2">${Kit.sel('cr-f', I18n.t('from'), opts, 'USD')}${Kit.sel('cr-t', I18n.t('to'), opts, 'MAD')}</div>
      ${Kit.out('cr-out')}
      <h3 class="sect-h">${ar ? 'تعديل الأسعار (مقابل الدرهم)' : I18n.lang === 'fr' ? 'Modifier les taux (par MAD)' : 'Edit rates (per MAD)'}</h3>
      <div class="kgrid2" id="cr-edit"></div>`;
    const edit = document.getElementById('cr-edit');
    keys.forEach(k => {
      if (k === 'MAD') return;
      const w = document.createElement('label');
      w.className = 'kfield';
      w.innerHTML = `<span class="klabel">${k}</span><input type="number" step="any" data-cur="${k}" value="${rates[k]}">`;
      w.querySelector('input').addEventListener('input', e => {
        const v = parseFloat(e.target.value);
        if (v > 0) { rates[k] = v; saved[k] = v; MindoxStorage.set('fx', saved); calc(); }
      });
      edit.appendChild(w);
    });
    function calc() {
      const v = Kit.numVal('cr-v');
      if (v === null) return Kit.err('cr-out', ar ? 'أدخل مبلغاً' : 'Enter an amount');
      const r = v * rates[Kit.val('cr-f')] / rates[Kit.val('cr-t')];
      Kit.showOut('cr-out', `<div class="kstat"><span>${v} ${Kit.val('cr-f')}</span><b>= ${+r.toFixed(4)} ${Kit.val('cr-t')}</b></div>`);
    }
    ['cr-v', 'cr-f', 'cr-t'].forEach(i => document.getElementById(i).addEventListener('input', calc));
    calc();
  }
});

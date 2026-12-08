/* MINDOX - حاسبة الخصومات */
ToolRegistry.register('calc-discount', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.num('dc-price', ar ? 'السعر الأصلي' : I18n.lang === 'fr' ? 'Prix initial' : 'Original price', '100')}
      ${Kit.num('dc-pct', ar ? 'نسبة الخصم %' : I18n.lang === 'fr' ? 'Remise %' : 'Discount %', '20')}
      ${Kit.out('dc-out')}`;
    const calc = () => {
      const p = Kit.numVal('dc-price'), d = Kit.numVal('dc-pct');
      if (p === null || d === null) return Kit.err('dc-out', ar ? 'أدخل الرقمين' : 'Enter both numbers');
      const saved = p * d / 100, final = p - saved;
      Kit.showOut('dc-out', `
        <div class="kstat"><span>${ar ? 'السعر بعد الخصم' : 'Final price'}</span><b>${+final.toFixed(2)}</b></div>
        <div class="kstat"><span>${ar ? 'التوفير' : 'You save'}</span><b>${+saved.toFixed(2)}</b></div>`);
    };
    ['dc-price', 'dc-pct'].forEach(i => document.getElementById(i).addEventListener('input', calc));
    calc();
  }
});

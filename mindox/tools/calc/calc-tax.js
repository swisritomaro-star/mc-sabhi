/* MINDOX - حاسبة الضرائب (إضافة/استخراج) */
ToolRegistry.register('calc-tax', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.num('tx-amount', ar ? 'المبلغ' : I18n.lang === 'fr' ? 'Montant' : 'Amount', '100')}
      ${Kit.num('tx-rate', ar ? 'نسبة الضريبة %' : I18n.lang === 'fr' ? 'Taux %' : 'Tax rate %', '20')}
      ${Kit.sel('tx-mode', '', [[0, ar ? 'إضافة الضريبة (بدون → مع)' : I18n.lang === 'fr' ? 'Ajouter la taxe (HT → TTC)' : 'Add tax (net → gross)'], [1, ar ? 'استخراج الضريبة (مع → بدون)' : I18n.lang === 'fr' ? 'Extraire la taxe (TTC → HT)' : 'Extract tax (gross → net)']])}
      ${Kit.out('tx-out')}`;
    const calc = () => {
      const a = Kit.numVal('tx-amount'), r = Kit.numVal('tx-rate'), m = +Kit.val('tx-mode');
      if (a === null || r === null) return Kit.err('tx-out', ar ? 'أدخل الرقمين' : 'Enter both numbers');
      let net, tax, gross;
      if (m === 0) { net = a; tax = a * r / 100; gross = a + tax; }
      else { gross = a; net = a / (1 + r / 100); tax = gross - net; }
      const L = ar ? ['بدون ضريبة', 'الضريبة', 'مع الضريبة'] : I18n.lang === 'fr' ? ['HT', 'Taxe', 'TTC'] : ['Net', 'Tax', 'Gross'];
      Kit.showOut('tx-out', `
        <div class="kstat"><span>${L[0]}</span><b>${+net.toFixed(2)}</b></div>
        <div class="kstat"><span>${L[1]}</span><b>${+tax.toFixed(2)}</b></div>
        <div class="kstat"><span>${L[2]}</span><b>${+gross.toFixed(2)}</b></div>`);
    };
    ['tx-amount', 'tx-rate', 'tx-mode'].forEach(i => document.getElementById(i).addEventListener('input', calc));
    calc();
  }
});

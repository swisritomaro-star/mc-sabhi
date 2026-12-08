/* MINDOX - حاسبة القروض (قسط شهري) */
ToolRegistry.register('calc-loan', {
  render(c) {
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      ${Kit.num('ln-p', ar ? 'مبلغ القرض' : I18n.lang === 'fr' ? 'Montant du prêt' : 'Loan amount', '100000')}
      ${Kit.num('ln-r', ar ? 'الفائدة السنوية %' : I18n.lang === 'fr' ? 'Taux annuel %' : 'Annual rate %', '5')}
      ${Kit.num('ln-n', ar ? 'المدة (أشهر)' : I18n.lang === 'fr' ? 'Durée (mois)' : 'Term (months)', '24')}
      ${Kit.out('ln-out')}`;
    const calc = () => {
      const P = Kit.numVal('ln-p'), R = Kit.numVal('ln-r'), N = Kit.numVal('ln-n');
      if (P === null || R === null || N === null || N <= 0) return Kit.err('ln-out', ar ? 'أكمل كل الحقول' : 'Fill all fields');
      const i = R / 100 / 12;
      const m = i === 0 ? P / N : P * i * Math.pow(1 + i, N) / (Math.pow(1 + i, N) - 1);
      const total = m * N;
      const L = ar ? ['القسط الشهري', 'المجموع الكلي', 'مجموع الفوائد'] : I18n.lang === 'fr' ? ['Mensualité', 'Total', 'Intérêts'] : ['Monthly payment', 'Total paid', 'Total interest'];
      Kit.showOut('ln-out', `
        <div class="kstat"><span>${L[0]}</span><b>${+m.toFixed(2)}</b></div>
        <div class="kstat"><span>${L[1]}</span><b>${+total.toFixed(2)}</b></div>
        <div class="kstat"><span>${L[2]}</span><b>${+(total - P).toFixed(2)}</b></div>`);
    };
    ['ln-p', 'ln-r', 'ln-n'].forEach(i => document.getElementById(i).addEventListener('input', calc));
    calc();
  }
});
